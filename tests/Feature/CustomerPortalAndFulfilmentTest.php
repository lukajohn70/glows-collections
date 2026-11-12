<?php

use App\Models\Invoice;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Shipment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('customer can access dashboard with recent orders and invoices', function () {
    $user = User::factory()->create([
        'name' => 'Mrs. Folashade A.',
        'email' => 'folashade@example.com',
    ]);

    $order = Order::create([
        'order_number' => 'GC-ORD-2026-000111',
        'user_id' => $user->id,
        'customer_name' => $user->name,
        'customer_email' => $user->email,
        'customer_phone' => '08012345678',
        'delivery_state' => 'Lagos',
        'delivery_city' => 'Victoria Island',
        'delivery_address' => 'Plot 10 Ozumba Mbadiwe',
        'subtotal' => 50000.00,
        'delivery_fee' => 2500.00,
        'total_amount' => 52500.00,
        'order_status' => 'confirmed',
    ]);

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Customer/Dashboard')
            ->has('recentOrders', 1)
            ->has('metrics')
    );
});

test('customer can view order tracking detail with live timeline', function () {
    $user = User::factory()->create([
        'name' => 'Alhaji Danjuma',
        'email' => 'danjuma@example.com',
    ]);

    $order = Order::create([
        'order_number' => 'GC-ORD-2026-000222',
        'user_id' => $user->id,
        'customer_name' => $user->name,
        'customer_email' => $user->email,
        'customer_phone' => '08098765432',
        'delivery_state' => 'Abuja',
        'delivery_city' => 'Maitama',
        'delivery_address' => 'No 5 Mississippi Street',
        'subtotal' => 65000.00,
        'delivery_fee' => 5000.00,
        'total_amount' => 70000.00,
        'order_status' => 'processing',
    ]);

    $response = $this->actingAs($user)->get(route('customer.orders.show', $order->uuid));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Customer/OrderDetail')
            ->where('order.order_number', 'GC-ORD-2026-000222')
            ->where('order.order_status', 'processing')
    );
});

test('guest can track order publicly by order number and contact email', function () {
    $order = Order::create([
        'order_number' => 'GC-ORD-2026-000333',
        'customer_name' => 'Chief Okon',
        'customer_email' => 'okon@example.com',
        'customer_phone' => '08055551234',
        'delivery_state' => 'Cross River',
        'delivery_city' => 'Calabar',
        'delivery_address' => 'Marina Road',
        'subtotal' => 80000.00,
        'delivery_fee' => 5500.00,
        'total_amount' => 85500.00,
        'order_status' => 'dispatched',
    ]);

    // Public lookup via form params
    $response = $this->get(route('orders.track', [
        'order_number' => 'GC-ORD-2026-000333',
        'contact' => 'okon@example.com',
    ]));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Storefront/OrderTracking')
            ->where('trackedOrder.order_number', 'GC-ORD-2026-000333')
            ->where('trackedOrder.order_status', 'dispatched')
    );
});

test('admin can dispatch shipment with courier name and waybill number', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $order = Order::create([
        'order_number' => 'GC-ORD-2026-000444',
        'customer_name' => 'Engr. Tunde',
        'customer_email' => 'tunde@example.com',
        'customer_phone' => '08077771111',
        'delivery_state' => 'Rivers',
        'delivery_city' => 'Port Harcourt',
        'delivery_address' => 'Old GRA',
        'subtotal' => 120000.00,
        'delivery_fee' => 5500.00,
        'total_amount' => 125500.00,
        'order_status' => 'ready_for_dispatch',
    ]);

    $response = $this->actingAs($admin)->post(route('admin.orders.shipment', $order->id), [
        'courier_name' => 'GIG Logistics',
        'tracking_number' => 'GIG-PHC-99887766',
        'dispatch_date' => now()->toDateString(),
        'estimated_delivery_date' => now()->addDays(3)->toDateString(),
        'shipping_cost' => 5500.00,
        'notes' => 'Waybill package picked up at hub.',
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $order->refresh();
    expect($order->order_status)->toBe('dispatched');

    $shipment = $order->shipments()->first();
    expect($shipment)->not->toBeNull();
    expect($shipment->courier_name)->toBe('GIG Logistics');
    expect($shipment->tracking_number)->toBe('GIG-PHC-99887766');
    expect($shipment->shipment_reference)->toStartWith('GC-SHP-');
});

test('admin can access financial reports and export CSV ledger', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    // 1. Check Financial Reports View
    $response = $this->actingAs($admin)->get(route('admin.reports.financial'));
    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Admin/Reports/Financial')
            ->has('metrics')
            ->has('divisionSales')
    );

    // 2. Check CSV export
    $csvResponse = $this->actingAs($admin)->get(route('admin.reports.export_csv'));
    $csvResponse->assertOk();
    expect($csvResponse->headers->get('content-type'))->toContain('text/csv');
});
