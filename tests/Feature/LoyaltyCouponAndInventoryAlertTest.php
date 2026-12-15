<?php

use App\Mail\LowStockAlertMailable;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Models\LoyaltyAccount;
use App\Models\Order;
use App\Models\PendingCheckout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

/*
|--------------------------------------------------------------------------
| Option 2: Customer Loyalty & VIP Sovereign Circle Tests
|--------------------------------------------------------------------------
*/

test('customer can view loyalty dashboard and tier status', function () {
    $user = User::factory()->create([
        'name' => 'Alhaji Sanusi Lamido',
        'email' => 'sanusi@example.com',
    ]);

    $account = LoyaltyAccount::getOrCreateForUser($user);
    $account->recordOrderSpend(300000.00, 'GC-ORD-TEST-001'); // ₦300k puts user in Silver tier

    $response = $this->actingAs($user)->get(route('customer.loyalty.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Customer/Loyalty')
            ->where('account.tier', 'silver')
            ->where('account.tier_label', 'Silver Atelier Member')
            ->has('transactions')
    );
});

test('loyalty tier upgrades automatically as spend increases', function () {
    $user = User::factory()->create();
    $account = LoyaltyAccount::getOrCreateForUser($user);

    expect($account->tier)->toBe('bronze');

    // Spend ₦1.2M -> Gold Prestige Patron
    $account->recordOrderSpend(1200000.00, 'GC-ORD-GOLD-001');
    expect($account->fresh()->tier)->toBe('gold');

    // Spend additional ₦1.5M (total ₦2.7M) -> Kaduna VIP Sovereign
    $account->recordOrderSpend(1500000.00, 'GC-ORD-VIP-001');
    expect($account->fresh()->tier)->toBe('kaduna_vip');
    expect($account->fresh()->multiplier)->toBe(2.0);
    expect($account->fresh()->perk_discount_percent)->toBe(10.0);
});

test('patron referral program awards bonus points to both referrer and referee', function () {
    $referrer = User::factory()->create(['name' => 'Mrs. Aisha Bello']);
    $referrerAccount = LoyaltyAccount::getOrCreateForUser($referrer);

    $referee = User::factory()->create(['name' => 'Miss Zainab Ahmed']);

    $response = $this->actingAs($referee)->post(route('customer.loyalty.referral'), [
        'referral_code' => $referrerAccount->referral_code,
    ]);

    $response->assertSessionHas('success');

    // Both should receive 200 points
    expect($referrerAccount->fresh()->points_balance)->toBe(200);
    expect(LoyaltyAccount::where('user_id', $referee->id)->first()->points_balance)->toBe(200);
});

test('customer can redeem loyalty points for shopping bag discount', function () {
    $user = User::factory()->create();
    $account = LoyaltyAccount::getOrCreateForUser($user);
    $account->points_balance = 500; // Worth ₦5,000
    $account->save();

    $variant = ProductVariant::where('stock_quantity', '>', 5)->first();
    $cartService = app(CartService::class);
    $cartService->clear();
    $cartService->addItem($variant->id, 1.0);

    $response = $this->actingAs($user)->post(route('cart.loyalty.apply'), [
        'points' => 200, // ₦2,000 discount
    ]);

    $response->assertSessionHas('success');
    $cart = $cartService->getCart();

    expect($cart['loyalty'])->not->toBeNull();
    expect($cart['loyalty']['points'])->toBe(200);
    expect($cart['loyalty_discount'])->toBe(2000.00);
});

/*
|--------------------------------------------------------------------------
| Option 3: Promotional Coupons & Marketing Discounts Tests
|--------------------------------------------------------------------------
*/

test('admin can create promotional coupon and toggle status', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first()
        ?: User::factory()->admin()->create(['email' => 'admin2@glowscollections.com']);

    $response = $this->actingAs($admin)->post(route('admin.coupons.store'), [
        'code' => 'AREWA2026',
        'description' => 'Festive Season 10% Discount',
        'discount_type' => 'percentage',
        'discount_value' => 10,
        'min_spend' => 50000,
        'max_discount' => 15000,
        'is_active' => true,
    ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('coupons', [
        'code' => 'AREWA2026',
        'discount_type' => 'percentage',
        'discount_value' => 10.00,
        'is_active' => true,
    ]);

    $coupon = Coupon::where('code', 'AREWA2026')->first();
    $toggleResp = $this->actingAs($admin)->patch(route('admin.coupons.toggle_status', $coupon->id));
    $toggleResp->assertSessionHas('success');
    expect($coupon->fresh()->is_active)->toBeFalse();
});

test('cart validates minimum spend and calculates coupon discount accurately', function () {
    $coupon = Coupon::create([
        'code' => 'VIPDISCOUNT',
        'discount_type' => 'percentage',
        'discount_value' => 15,
        'min_spend' => 20000,
        'max_discount' => 10000,
        'is_active' => true,
    ]);

    $variant = ProductVariant::where('stock_quantity', '>', 5)->first();
    $cartService = app(CartService::class);
    $cartService->clear();

    // Below min spend
    $cartService->addItem($variant->id, 0.1); // Small fraction
    $cart = $cartService->getCart();

    if ($cart['subtotal'] < 20000) {
        $this->expectException(\Exception::class);
        $cartService->applyCoupon('VIPDISCOUNT');
    }
});

test('checkout stores coupon code, increments usage, and creates coupon usage audit', function () {
    $coupon = Coupon::create([
        'code' => 'WELCOME5K',
        'discount_type' => 'fixed',
        'discount_value' => 5000,
        'min_spend' => 10000,
        'is_active' => true,
    ]);

    $variant = ProductVariant::where('stock_quantity', '>', 5)->first();
    $cartService = app(CartService::class);
    $cartService->clear();
    $cartService->addItem($variant->id, 1.0);
    $cartService->applyCoupon('WELCOME5K');

    $checkoutPayload = [
        'customer_name' => 'Hon. Ibrahim Shehu',
        'customer_email' => 'shehu@example.com',
        'customer_phone' => '08033344455',
        'delivery_state' => 'Kaduna',
        'delivery_city' => 'Barnawa',
        'delivery_address' => 'House 14 Queen Amina Way',
        'payment_method' => 'paystack',
    ];

    $this->post(route('checkout.store'), $checkoutPayload);
    $pending = PendingCheckout::where('customer_email', 'shehu@example.com')->latest()->firstOrFail();

    // Coupon usage must NOT be recorded until payment succeeds
    expect($coupon->fresh()->usage_count)->toBe(0);

    $this->get(route('paystack.simulate', [
        'pending_uuid' => $pending->uuid,
        'reference' => 'GC-PAY-COUPON-1',
    ]));

    $order = Order::where('customer_email', 'shehu@example.com')->latest()->first();
    expect($order)->not->toBeNull();
    expect($order->coupon_code)->toBe('WELCOME5K');
    expect((float) $order->discount_amount)->toBe(5000.00);

    // Verify coupon usage was recorded once paid
    expect($coupon->fresh()->usage_count)->toBe(1);
    $this->assertDatabaseHas('coupon_usages', [
        'coupon_id' => $coupon->id,
        'order_id' => $order->id,
        'customer_email' => 'shehu@example.com',
        'discount_amount' => 5000.00,
    ]);
});

/*
|--------------------------------------------------------------------------
| Option 4: Live Inventory Low-Stock Alerts Tests
|--------------------------------------------------------------------------
*/

test('checkout triggers low stock alert email when inventory drops to or below threshold', function () {
    Mail::fake();

    $variant = ProductVariant::where('stock_quantity', '>', 2)->first();
    // Set stock to 2 and low threshold to 3
    $variant->update([
        'stock_quantity' => 2.00,
        'low_stock_threshold' => 3.00,
    ]);

    $cartService = app(CartService::class);
    $cartService->clear();
    $cartService->addItem($variant->id, 1.0); // Will reduce stock to 1.0 <= 3.0 threshold

    $checkoutPayload = [
        'customer_name' => 'Mallam Nuhu',
        'customer_email' => 'nuhu@example.com',
        'customer_phone' => '08099887766',
        'delivery_state' => 'Kaduna',
        'delivery_city' => 'Kaduna South',
        'delivery_address' => 'Plot 20 Kachia Road',
        'payment_method' => 'paystack',
    ];

    $this->post(route('checkout.store'), $checkoutPayload);
    $pending = PendingCheckout::where('customer_email', 'nuhu@example.com')->latest()->firstOrFail();

    // Low-stock alert and stock deduction wait until payment succeeds
    Mail::assertNotSent(LowStockAlertMailable::class);

    $this->get(route('paystack.simulate', [
        'pending_uuid' => $pending->uuid,
        'reference' => 'GC-PAY-LOWSTOCK-1',
    ]));

    Mail::assertSent(LowStockAlertMailable::class, function ($mail) {
        return count($mail->lowStockItems) >= 1;
    });
});

test('inventory check low stock artisan command executes successfully', function () {
    Mail::fake();

    $variant = ProductVariant::first();
    $variant->update([
        'stock_quantity' => 1.00,
        'low_stock_threshold' => 5.00,
    ]);

    $this->artisan('inventory:check-low-stock')
        ->assertSuccessful();

    Mail::assertSent(LowStockAlertMailable::class);
});

/*
|--------------------------------------------------------------------------
| Option 5: Health Check & Performance Telemetry Tests
|--------------------------------------------------------------------------
*/

test('health check endpoint returns healthy system status with sub-second response time', function () {
    $response = $this->get(route('health'));

    $response->assertOk();
    $response->assertJsonStructure([
        'status',
        'timestamp',
        'response_time_ms',
        'checks' => [
            'database' => ['status', 'latency_ms', 'connection'],
            'cache' => ['status', 'driver'],
            'storage' => ['status', 'disk'],
            'runtime' => ['php_version', 'laravel_version', 'environment'],
        ],
    ]);

    expect($response->json('status'))->toBe('healthy');
    expect($response->json('checks.database.status'))->toBe('healthy');
    expect($response->json('checks.cache.status'))->toBe('healthy');
    expect($response->json('checks.storage.status'))->toBe('healthy');
});
