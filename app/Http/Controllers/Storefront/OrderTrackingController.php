<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderTrackingController extends Controller
{
    /**
     * Display the public order tracking search page.
     */
    public function index(Request $request): Response
    {
        $order = null;
        $orderNumber = $request->query('order_number');
        $contact = $request->query('contact'); // email or phone

        if ($orderNumber && $contact) {
            $order = Order::with(['items', 'invoice', 'latestShipment'])
                ->where('order_number', trim($orderNumber))
                ->where(function ($q) use ($contact) {
                    $q->where('customer_email', trim($contact))
                      ->orWhere('customer_phone', trim($contact));
                })
                ->first();
        }

        return Inertia::render('Storefront/OrderTracking', [
            'trackedOrder' => $order,
            'queriedOrderNumber' => $orderNumber,
            'queriedContact' => $contact,
            'notFound' => ($orderNumber && $contact && ! $order),
        ]);
    }

    /**
     * View tracking directly via secure non-guessable UUID link.
     */
    public function show(string $uuid): Response
    {
        $order = Order::with(['items', 'invoice', 'shipments', 'latestShipment'])
            ->where('uuid', $uuid)
            ->firstOrFail();

        return Inertia::render('Storefront/OrderTracking', [
            'trackedOrder' => $order,
            'queriedOrderNumber' => $order->order_number,
            'queriedContact' => $order->customer_email,
            'notFound' => false,
        ]);
    }
}
