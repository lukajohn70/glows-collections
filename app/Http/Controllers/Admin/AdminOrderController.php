<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\OrderDispatchedMailable;
use App\Models\Order;
use App\Models\Shipment;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    /**
     * Display all customer orders.
     */
    public function index(Request $request): Response
    {
        $query = Order::with(['items', 'invoice', 'latestShipment']);

        if ($status = $request->input('status')) {
            $query->where('order_status', $status);
        }

        if ($channel = $request->input('channel')) {
            $query->where('order_channel', $channel);
        }

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_email', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%");
            });
        }

        $orders = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only(['status', 'channel', 'search']),
        ]);
    }

    /**
     * Display specific order details, payment status, and fulfilment controls.
     */
    public function show(int $id): Response
    {
        $order = Order::with([
            'items',
            'invoice.payments',
            'invoice.receipts',
            'shipments' => function ($q) {
                $q->latest();
            },
        ])->findOrFail($id);

        return Inertia::render('Admin/Orders/Show', [
            'order' => $order,
        ]);
    }

    /**
     * Advance or update the order status.
     */
    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $order = Order::findOrFail($id);

        $validated = $request->validate([
            'order_status' => 'required|in:pending_payment,payment_review,confirmed,processing,ready_for_dispatch,dispatched,delivered,cancelled,refunded',
            'notes' => 'nullable|string|max:500',
        ]);

        $order->update([
            'order_status' => $validated['order_status'],
            'notes' => $validated['notes'] ? ($order->notes . "\n" . now()->format('Y-m-d H:i') . ": " . $validated['notes']) : $order->notes,
        ]);

        return back()->with('success', "Order status updated to " . strtoupper(str_replace('_', ' ', $validated['order_status'])));
    }

    /**
     * Record a nationwide delivery shipment and dispatch the order.
     */
    public function createShipment(Request $request, int $id): RedirectResponse
    {
        $order = Order::with('items')->findOrFail($id);

        $validated = $request->validate([
            'courier_name' => 'required|string|max:100', // e.g., 'GIG Logistics', 'DHL Express', 'Kwik'
            'tracking_number' => 'nullable|string|max:100',
            'dispatch_date' => 'required|date',
            'estimated_delivery_date' => 'nullable|date',
            'shipping_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $year = (int) date('Y');
        $shipmentCount = Shipment::whereYear('created_at', $year)->count() + 1;
        $reference = sprintf('GC-SHP-%04d-%06d', $year, $shipmentCount);

        $shipment = Shipment::create([
            'order_id' => $order->id,
            'shipment_reference' => $reference,
            'courier_name' => $validated['courier_name'],
            'tracking_number' => $validated['tracking_number'] ?? null,
            'dispatch_date' => $validated['dispatch_date'],
            'estimated_delivery_date' => $validated['estimated_delivery_date'] ?? null,
            'status' => 'dispatched',
            'shipping_cost' => $validated['shipping_cost'] ?? 0,
            'notes' => $validated['notes'] ?? null,
            'created_by' => $request->user()?->id,
        ]);

        // Advance order status to dispatched
        $order->update(['order_status' => 'dispatched']);

        // Send dispatch notification email to customer
        if ($order->customer_email) {
            try {
                Mail::to($order->customer_email)->send(new OrderDispatchedMailable($order, $shipment));
            } catch (\Throwable $e) {
                Log::error("Failed to send OrderDispatchedMailable for shipment {$shipment->id}: " . $e->getMessage());
            }
        }

        return back()->with('success', "Shipment {$reference} dispatched via {$validated['courier_name']}! Waybill generated and dispatch email sent to {$order->customer_email}.");
    }

    /**
     * Download or stream the official A4 Dispatch Waybill & Packing Slip PDF.
     */
    public function downloadWaybill(int $shipmentId)
    {
        $shipment = Shipment::with('order.items')->findOrFail($shipmentId);
        $order = $shipment->order;

        $pdf = Pdf::loadView('pdf.waybill', [
            'shipment' => $shipment,
            'order' => $order,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("{$shipment->shipment_reference}-waybill.pdf");
    }

    /**
     * Resend the dispatch notification email with waybill PDF attachment.
     */
    public function resendDispatchEmail(int $shipmentId): RedirectResponse
    {
        $shipment = Shipment::with('order.items')->findOrFail($shipmentId);
        $order = $shipment->order;

        if (!$order || !$order->customer_email) {
            return back()->with('error', 'Customer email address is not recorded on this order.');
        }

        Mail::to($order->customer_email)->send(new OrderDispatchedMailable($order, $shipment));

        return back()->with('success', "Dispatch waybill email resent to {$order->customer_email}.");
    }

    /**
     * Update the logistics delivery status of an existing shipment.
     */
    public function updateShipmentStatus(Request $request, int $shipmentId): RedirectResponse
    {
        $shipment = Shipment::with('order')->findOrFail($shipmentId);

        $validated = $request->validate([
            'status' => 'required|in:processing,ready_for_dispatch,dispatched,in_transit,out_for_delivery,delivered,failed,returned',
        ]);

        $updates = ['status' => $validated['status']];
        if ($validated['status'] === 'delivered') {
            $updates['delivered_at'] = now();
            $shipment->order?->update(['order_status' => 'delivered']);
        }

        $shipment->update($updates);

        return back()->with('success', "Shipment {$shipment->shipment_reference} marked as " . strtoupper(str_replace('_', ' ', $validated['status'])));
    }
}
