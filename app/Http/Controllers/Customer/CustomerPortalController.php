<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\PaymentReceipt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerPortalController extends Controller
{
    /**
     * Display the customer dashboard overview.
     */
    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $recentOrders = Order::with(['items', 'invoice', 'latestShipment'])
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->take(5)
            ->get();

        $recentInvoices = Invoice::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->take(5)
            ->get();

        $totalSpent = (float) Invoice::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->sum('amount_paid');

        $activeOrdersCount = Order::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->whereNotIn('order_status', ['delivered', 'cancelled'])
            ->count();

        return Inertia::render('Customer/Dashboard', [
            'recentOrders' => $recentOrders,
            'recentInvoices' => $recentInvoices,
            'metrics' => [
                'total_spent' => $totalSpent,
                'active_orders' => $activeOrdersCount,
                'total_orders' => $recentOrders->count(),
            ],
        ]);
    }

    /**
     * Display all customer orders.
     */
    public function orders(Request $request): Response
    {
        $user = $request->user();

        $orders = Order::with(['items', 'invoice', 'latestShipment'])
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->paginate(10);

        return Inertia::render('Customer/Orders', [
            'orders' => $orders,
        ]);
    }

    /**
     * Display a specific order with live tracking progress timeline.
     */
    public function orderDetail(Request $request, string $uuid): Response
    {
        $user = $request->user();

        $order = Order::with(['items', 'invoice', 'shipments', 'latestShipment'])
            ->where('uuid', $uuid)
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->firstOrFail();

        return Inertia::render('Customer/OrderDetail', [
            'order' => $order,
        ]);
    }

    /**
     * Display customer invoices and receipts.
     */
    public function invoices(Request $request): Response
    {
        $user = $request->user();

        $invoices = Invoice::with(['receipts', 'order'])
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->paginate(10);

        return Inertia::render('Customer/Invoices', [
            'invoices' => $invoices,
        ]);
    }
}
