<?php

use App\Models\CustomerMeasurement;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PendingCheckout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('guest is redirected to login when accessing measurements page', function () {
    $response = $this->get(route('customer.measurements.index'));
    $response->assertRedirect(route('login'));
});

test('authenticated customer can access measurements page and see their profiles', function () {
    $user = User::factory()->create([
        'name' => 'Alhaji Bashir',
        'email' => 'bashir@example.com',
    ]);

    CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Royal Agbada Cut',
        'gender' => 'men',
        'unit' => 'inches',
        'bust_chest' => 44.00,
        'agbada_span' => 64.00,
        'head_circumference' => 23.00,
        'is_default' => true,
    ]);

    $response = $this->actingAs($user)->get(route('customer.measurements.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Customer/Measurements')
            ->has('measurements', 1)
            ->where('measurements.0.profile_name', 'Royal Agbada Cut')
            ->where('measurements.0.is_default', true)
    );
});

test('customer can create measurement profile and first profile automatically becomes default', function () {
    $user = User::factory()->create([
        'name' => 'Hajiya Amina',
        'email' => 'amina@example.com',
    ]);

    $response = $this->actingAs($user)->post(route('customer.measurements.store'), [
        'profile_name' => 'Wedding Boubou & Auto-Gele',
        'gender' => 'women',
        'unit' => 'inches',
        'bust_chest' => 40.50,
        'waist' => 34.00,
        'hips' => 46.00,
        'shoulder_width' => 17.50,
        'sleeve_length' => 24.00,
        'shirt_kaftan_length' => 60.00,
        'head_circumference' => 22.50,
        'additional_notes' => 'Prefer floor-length sweeping hem for bridal reception.',
        'is_default' => false, // should still be forced true since it's the first profile
    ]);

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('customer_measurements', [
        'user_id' => $user->id,
        'profile_name' => 'Wedding Boubou & Auto-Gele',
        'gender' => 'women',
        'unit' => 'inches',
        'bust_chest' => 40.50,
        'head_circumference' => 22.50,
        'is_default' => true,
    ]);
});

test('customer can set a profile as default and unset other profiles', function () {
    $user = User::factory()->create();

    $profile1 = CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Profile 1',
        'gender' => 'men',
        'unit' => 'inches',
        'is_default' => true,
    ]);

    $profile2 = CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Profile 2',
        'gender' => 'men',
        'unit' => 'cm',
        'is_default' => false,
    ]);

    $response = $this->actingAs($user)->patch(route('customer.measurements.default', $profile2->id));

    $response->assertSessionHas('success');
    expect($profile1->fresh()->is_default)->toBeFalse();
    expect($profile2->fresh()->is_default)->toBeTrue();
});

test('customer can update their measurement profile', function () {
    $user = User::factory()->create();

    $profile = CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Senator Suit Cut',
        'gender' => 'men',
        'unit' => 'inches',
        'bust_chest' => 42.00,
        'trouser_length' => 40.00,
        'is_default' => true,
    ]);

    $response = $this->actingAs($user)->patch(route('customer.measurements.update', $profile->id), [
        'profile_name' => 'Updated Senator Suit Cut',
        'gender' => 'men',
        'unit' => 'inches',
        'bust_chest' => 43.00,
        'trouser_length' => 41.50,
        'additional_notes' => 'Slightly tapered ankle opening.',
        'is_default' => true,
    ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('customer_measurements', [
        'id' => $profile->id,
        'profile_name' => 'Updated Senator Suit Cut',
        'bust_chest' => 43.00,
        'trouser_length' => 41.50,
    ]);
});

test('customer can delete a measurement profile and fallback default is assigned if needed', function () {
    $user = User::factory()->create();

    $profile1 = CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Profile To Delete',
        'gender' => 'unisex',
        'unit' => 'inches',
        'is_default' => true,
    ]);

    $profile2 = CustomerMeasurement::create([
        'user_id' => $user->id,
        'profile_name' => 'Remaining Profile',
        'gender' => 'unisex',
        'unit' => 'inches',
        'is_default' => false,
    ]);

    $response = $this->actingAs($user)->delete(route('customer.measurements.destroy', $profile1->id));

    $response->assertSessionHas('success');
    $this->assertDatabaseMissing('customer_measurements', ['id' => $profile1->id]);
    expect($profile2->fresh()->is_default)->toBeTrue();
});

test('customer cannot edit or delete another users measurement profile', function () {
    $user1 = User::factory()->create();
    $user2 = User::factory()->create();

    $profile = CustomerMeasurement::create([
        'user_id' => $user1->id,
        'profile_name' => 'User1 Private Profile',
        'gender' => 'men',
        'unit' => 'inches',
        'is_default' => true,
    ]);

    $response = $this->actingAs($user2)->delete(route('customer.measurements.destroy', $profile->id));
    $response->assertNotFound();

    $response2 = $this->actingAs($user2)->patch(route('customer.measurements.update', $profile->id), [
        'profile_name' => 'Hacked Name',
        'gender' => 'men',
        'unit' => 'inches',
    ]);
    $response2->assertNotFound();
});

test('cart service differentiates standard rtw and bespoke items of the same variant', function () {
    $variant = ProductVariant::where('stock_quantity', '>', 5)->first();
    expect($variant)->not->toBeNull();

    $cartService = app(CartService::class);
    $cartService->clear();

    // 1. Add standard RTW item
    $cartService->addItem($variant->id, 1.0);

    // 2. Add bespoke item with custom measurements
    $bespokeMeasurements = [
        'profile_name' => 'Custom Kaftan',
        'unit' => 'inches',
        'bust_chest' => 44,
        'shoulder_width' => 19,
        'shirt_kaftan_length' => 42,
    ];
    $cartService->addItem($variant->id, 1.0, $bespokeMeasurements);

    $cart = $cartService->getCart();

    // Must be 2 separate items in cart
    expect($cart['items'])->toHaveCount(2);

    $standardItem = collect($cart['items'])->firstWhere('is_bespoke', false);
    $bespokeItem = collect($cart['items'])->firstWhere('is_bespoke', true);

    expect($standardItem)->not->toBeNull();
    expect($bespokeItem)->not->toBeNull();
    expect($bespokeItem['key'])->toContain('bespoke');
    expect($bespokeItem['custom_measurements_summary'])->toContain('Bust/Chest: 44in');

    // Remove bespoke item by key
    $cartService->removeItem($bespokeItem['key']);
    $cartAfterRemove = $cartService->getCart();

    expect($cartAfterRemove['items'])->toHaveCount(1);
    expect($cartAfterRemove['items'][0]['is_bespoke'])->toBeFalse();
});

test('checkout stores custom measurements and snapshots bespoke summary on order items and invoice', function () {
    $variant = ProductVariant::where('stock_quantity', '>', 5)->first();
    $cartService = app(CartService::class);
    $cartService->clear();

    $bespokeMeasurements = [
        'profile_name' => 'Atelier Agbada Cut',
        'unit' => 'inches',
        'bust_chest' => 46,
        'shoulder_width' => 20,
        'agbada_span' => 66,
        'head_circumference' => 23.5,
        'additional_notes' => 'Gold metallic embroidery thread on chest.',
    ];

    $cartService->addItem($variant->id, 1.0, $bespokeMeasurements);

    $checkoutPayload = [
        'customer_name' => 'Dr. Yakubu Gowon',
        'customer_email' => 'yakubu@example.com',
        'customer_phone' => '08022233344',
        'delivery_state' => 'Kaduna',
        'delivery_city' => 'Kaduna North',
        'delivery_address' => 'No 15 Isa Kaita Road',
        'delivery_landmark' => 'Near State House',
        'payment_method' => 'paystack',
    ];

    $this->post(route('checkout.store'), $checkoutPayload);
    $pending = PendingCheckout::where('customer_email', 'yakubu@example.com')->latest()->firstOrFail();

    $this->get(route('paystack.simulate', [
        'pending_uuid' => $pending->uuid,
        'reference' => 'GC-PAY-BESPOKE-1',
    ]));

    $order = Order::where('customer_email', 'yakubu@example.com')->latest()->first();
    expect($order)->not->toBeNull();

    $orderItem = OrderItem::where('order_id', $order->id)->first();
    expect($orderItem)->not->toBeNull();
    expect($orderItem->custom_measurements)->toBeArray();
    expect($orderItem->custom_measurements['agbada_span'])->toEqual(66);
    expect($orderItem->variant_details_snapshot)->toContain('Bespoke:');
    expect($orderItem->variant_details_snapshot)->toContain('Agbada Span: 66in');

    // Verify invoice snapshot
    $invoice = Invoice::where('order_id', $order->id)->first();
    expect($invoice)->not->toBeNull();
    $invoiceItem = $invoice->items()->first();
    expect($invoiceItem->description_snapshot)->toContain('Bespoke:');
});
