<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
        $order = Order::findOrFail($id);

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

        Shipment::create([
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

        return back()->with('success', "Shipment {$reference} dispatched via {$validated['courier_name']}! Order status updated to DISPATCHED.");
    }
}
