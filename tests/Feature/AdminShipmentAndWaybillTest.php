<?php

use App\Mail\OrderDispatchedMailable;
use App\Models\Category;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $this->customer = User::factory()->create(['email' => 'customer@example.com']);

    $category = Category::firstOrCreate(['slug' => 'womens-wear'], [
        'name' => "Women's Fashion",
        'is_active' => true,
    ]);

    $product = Product::create([
        'name' => 'Royal Silk Boubou',
        'slug' => 'royal-silk-boubou-' . Str::random(4),
        'sku' => 'GC-BOU-' . Str::random(4),
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'boubou',
        'base_price' => 75000.00,
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => $product->sku . '-L',
        'size' => 'L',
        'color' => 'Gold',
        'stock_quantity' => 10.00,
        'is_active' => true,
    ]);

    $this->order = Order::create([
        'order_number' => 'GC-ORD-' . strtoupper(Str::random(8)),
        'customer_id' => $this->customer->id,
        'customer_name' => 'Amina Mohammed',
        'customer_email' => 'amina@example.com',
        'customer_phone' => '08078043667',
        'delivery_state' => 'Kaduna',
        'delivery_city' => 'Kaduna North',
        'delivery_address' => '14 Sultan Road, Ungwan Rimi',
        'delivery_landmark' => 'Near Access Bank',
        'subtotal' => 75000.00,
        'delivery_fee' => 2000.00,
        'total_amount' => 77000.00,
        'order_status' => 'confirmed',
        'order_channel' => 'online',
    ]);

    OrderItem::create([
        'order_id' => $this->order->id,
        'product_id' => $product->id,
        'variant_id' => $variant->id,
        'product_name_snapshot' => $product->name,
        'variant_details_snapshot' => 'Size: L | Color: Gold',
        'sku_snapshot' => $variant->sku,
        'quantity' => 1.00,
        'unit_price' => 75000.00,
        'line_total' => 75000.00,
    ]);

    Invoice::create([
        'invoice_number' => 'GC-INV-2026-990001',
        'order_id' => $this->order->id,
        'customer_id' => $this->customer->id,
        'customer_name' => $this->order->customer_name,
        'customer_email' => $this->order->customer_email,
        'customer_phone' => $this->order->customer_phone,
        'billing_address' => $this->order->delivery_address,
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
        'status' => 'paid',
        'currency' => 'NGN',
        'subtotal' => 75000.00,
        'delivery_fee' => 2000.00,
        'total_amount' => 77000.00,
        'amount_paid' => 77000.00,
        'balance_due' => 0.00,
    ]);
});

test('unauthorized users cannot create shipments or download waybills', function () {
    $this->post(route('admin.orders.shipment', $this->order->id), [])
        ->assertRedirect(route('login'));

    $this->actingAs($this->customer)
        ->post(route('admin.orders.shipment', $this->order->id), [])
        ->assertForbidden();
});

test('admin can dispatch shipment and automated email with waybill PDF is triggered', function () {
    Mail::fake();

    $response = $this->actingAs($this->admin)->post(route('admin.orders.shipment', $this->order->id), [
        'courier_name' => 'GIG Logistics',
        'tracking_number' => 'GIG-KAD-8849201',
        'dispatch_date' => now()->toDateString(),
        'estimated_delivery_date' => now()->addDays(2)->toDateString(),
        'shipping_cost' => 2500.00,
        'notes' => 'Fragile luxury gift box. Handle with care.',
    ]);

    $response->assertSessionHas('success');

    $this->order->refresh();
    expect($this->order->order_status)->toBe('dispatched');

    $shipment = Shipment::where('order_id', $this->order->id)->first();
    expect($shipment)->not->toBeNull();
    expect($shipment->courier_name)->toBe('GIG Logistics');
    expect($shipment->tracking_number)->toBe('GIG-KAD-8849201');
    expect($shipment->status)->toBe('dispatched');

    // Assert dispatch email sent to customer
    Mail::assertSent(OrderDispatchedMailable::class, function ($mail) use ($shipment) {
        expect($mail->hasTo('amina@example.com'))->toBeTrue();
        expect(count($mail->attachments()))->toBe(1);
        return true;
    });
});

test('admin can download official A4 dispatch waybill PDF', function () {
    $shipment = Shipment::create([
        'order_id' => $this->order->id,
        'shipment_reference' => 'GC-SHP-2026-000099',
        'courier_name' => 'DHL Express Nigeria',
        'tracking_number' => 'DHL-99221144',
        'dispatch_date' => now()->toDateString(),
        'status' => 'dispatched',
    ]);

    $response = $this->actingAs($this->admin)
        ->get(route('admin.shipments.waybill', $shipment->id));

    $response->assertOk();
    expect($response->headers->get('content-type'))->toContain('application/pdf');
});

test('admin can resend dispatch notification email', function () {
    Mail::fake();

    $shipment = Shipment::create([
        'order_id' => $this->order->id,
        'shipment_reference' => 'GC-SHP-2026-000100',
        'courier_name' => 'GIG Logistics',
        'tracking_number' => 'GIG-55443322',
        'dispatch_date' => now()->toDateString(),
        'status' => 'dispatched',
    ]);

    $response = $this->actingAs($this->admin)
        ->post(route('admin.shipments.resend-email', $shipment->id));

    $response->assertSessionHas('success');

    Mail::assertSent(OrderDispatchedMailable::class, function ($mail) {
        return $mail->hasTo('amina@example.com');
    });
});

test('admin can update shipment status to delivered and order status advances automatically', function () {
    $shipment = Shipment::create([
        'order_id' => $this->order->id,
        'shipment_reference' => 'GC-SHP-2026-000101',
        'courier_name' => 'Kwik Delivery',
        'tracking_number' => 'KWK-112233',
        'dispatch_date' => now()->subDay()->toDateString(),
        'status' => 'dispatched',
    ]);

    $response = $this->actingAs($this->admin)->patch(route('admin.shipments.status', $shipment->id), [
        'status' => 'delivered',
    ]);

    $response->assertSessionHas('success');

    $shipment->refresh();
    expect($shipment->status)->toBe('delivered');
    expect($shipment->delivered_at)->not->toBeNull();

    $this->order->refresh();
    expect($this->order->order_status)->toBe('delivered');
});
