<?php

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('unauthenticated user cannot access admin settings', function () {
    $response = $this->get(route('admin.settings.index'));
    $response->assertRedirect(route('login'));
});

test('non-admin user cannot access admin settings', function () {
    $customer = User::factory()->create([
        'email' => 'customer@example.com',
    ]);

    $response = $this->actingAs($customer)->get(route('admin.settings.index'));
    $response->assertForbidden();
});

test('admin can view settings console with masked secret key and webhook url', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    // Store a sample secret key in Setting
    Setting::set('paystack_secret_key', 'sk_live_abcdef1234567890abcdef1234567890', true, 'payments');
    Setting::set('paystack_public_key', 'pk_live_1234567890abcdef', false, 'payments');

    $response = $this->actingAs($admin)->get(route('admin.settings.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Admin/Settings/Index')
            ->has('paystack', fn ($paystack) =>
                $paystack->where('public_key', 'pk_live_1234567890abcdef')
                    ->where('has_secret_key', true)
                    ->where('mode', 'test')
                    ->where('enabled', true)
                    ->where('webhook_url', url('/webhooks/paystack'))
                    ->etc()
            )
            ->has('store', fn ($store) =>
                $store->where('bank_name', 'Zenith Bank PLC')
                    ->where('account_name', 'Glows Collections Limited')
                    ->where('atelier_phone', '+234 807 804 3667')
                    ->etc()
            )
            ->has('system')
    );

    // Verify secret key is masked and not exposed in raw format
    $inertiaProps = $response->viewData('page')['props']['paystack'];
    expect($inertiaProps['secret_key_masked'])->toContain('•');
    expect($inertiaProps['secret_key_masked'])->not->toBe('sk_live_abcdef1234567890abcdef1234567890');
});

test('admin can update paystack public key, mode and encrypted secret key', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $response = $this->actingAs($admin)->post(route('admin.settings.paystack'), [
        'paystack_public_key' => 'pk_live_custom9988776655',
        'paystack_secret_key' => 'sk_live_custom998877665544332211',
        'paystack_mode' => 'live',
        'paystack_enabled' => true,
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('admin.settings.index'));

    expect(Setting::get('paystack_public_key'))->toBe('pk_live_custom9988776655');
    expect(Setting::get('paystack_mode'))->toBe('live');
    expect(Setting::get('paystack_enabled'))->toBe('1');

    // Verify encrypted in database
    $rawRecord = Setting::where('key', 'paystack_secret_key')->first();
    expect($rawRecord->is_encrypted)->toBeTrue();
    expect($rawRecord->value)->not->toBe('sk_live_custom998877665544332211');
    expect(Crypt::decryptString($rawRecord->value))->toBe('sk_live_custom998877665544332211');
});

test('masked secret key with bullet points does not overwrite existing key', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    // Store existing key
    Setting::set('paystack_secret_key', 'sk_live_original_sacred_key_123', true, 'payments');

    // Admin updates other fields and posts back masked representation
    $response = $this->actingAs($admin)->post(route('admin.settings.paystack'), [
        'paystack_public_key' => 'pk_live_updated',
        'paystack_secret_key' => 'sk_live_•••••••••••••••_123',
        'paystack_mode' => 'live',
        'paystack_enabled' => true,
    ]);

    $response->assertSessionHasNoErrors();
    expect(Setting::get('paystack_secret_key'))->toBe('sk_live_original_sacred_key_123');
});

test('admin can test paystack connection with local sandbox key', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    Setting::set('paystack_secret_key', 'sk_test_placeholder', true, 'payments');

    $response = $this->actingAs($admin)->post(route('admin.settings.paystack.test'), [
        'secret_key' => '',
    ]);

    $response->assertRedirect(route('admin.settings.index'));
    $response->assertSessionHas('success');
});

test('admin can test paystack live API with Http fake', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    Http::fake([
        'https://api.paystack.co/balance' => Http::response([
            'status' => true,
            'message' => 'Balances retrieved',
            'data' => [
                [
                    'currency' => 'NGN',
                    'balance' => 45000000, // 450,000 NGN
                ],
            ],
        ], 200),
    ]);

    Setting::set('paystack_secret_key', 'sk_live_real_paystack_key_999', true, 'payments');

    $response = $this->actingAs($admin)->post(route('admin.settings.paystack.test'), [
        'secret_key' => '',
    ]);

    $response->assertRedirect(route('admin.settings.index'));
    $response->assertSessionHas('success');
    expect(session('success'))->toContain('450,000.00');
});

test('admin can update store contact and bank transfer details', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $response = $this->actingAs($admin)->post(route('admin.settings.store'), [
        'bank_name' => 'Guaranty Trust Bank (GTBank)',
        'account_name' => 'Glows Haute Couture LTD',
        'account_number' => '0123456789',
        'sort_code' => '058152062',
        'bank_instructions' => 'Include Invoice # as narration.',
        'atelier_phone' => '+234 807 804 3667',
        'concierge_email' => 'atelier@glowscollections.com',
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('admin.settings.index'));

    expect(Setting::get('bank_name'))->toBe('Guaranty Trust Bank (GTBank)');
    expect(Setting::get('account_name'))->toBe('Glows Haute Couture LTD');
    expect(Setting::get('account_number'))->toBe('0123456789');
    expect(Setting::get('sort_code'))->toBe('058152062');
    expect(Setting::get('atelier_phone'))->toBe('+234 807 804 3667');
    expect(Setting::get('concierge_email'))->toBe('atelier@glowscollections.com');
});

test('checkout page dynamically adopts bank transfer details configured in settings', function () {
    $product = \App\Models\Product::first();
    $variant = $product->variants()->first();

    // Add item to cart
    $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 1,
    ]);

    Setting::set('bank_name', 'First Bank of Nigeria', false, 'banking');
    Setting::set('account_number', '3099887766', false, 'banking');

    $response = $this->get(route('checkout.index'));
    $response->assertOk();

    $response->assertInertia(fn ($page) =>
        $page->component('Storefront/Checkout')
            ->has('bankDetails', fn ($bank) =>
                $bank->where('bank_name', 'First Bank of Nigeria')
                    ->where('account_number', '3099887766')
                    ->etc()
            )
    );
});

test('paystack controller resolves secret key dynamically from database setting over config', function () {
    $invoice = \App\Models\Invoice::create([
        'invoice_number' => 'GC-INV-TEST-KEY-001',
        'customer_name' => 'Alhaji Sanusi Lamido',
        'customer_email' => 'sanusi@example.com',
        'customer_phone' => '08023456789',
        'currency' => 'NGN',
        'subtotal' => 150000.00,
        'delivery_fee' => 0.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 150000.00,
        'amount_paid' => 0.00,
        'balance_due' => 150000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    Setting::set('paystack_secret_key', 'sk_live_db_setting_custom_key_override_xyz', true, 'payments');

    Http::fake([
        'https://api.paystack.co/transaction/initialize' => Http::response([
            'status' => true,
            'data' => [
                'authorization_url' => 'https://checkout.paystack.com/0011223344',
                'access_code' => '0011223344',
                'reference' => 'GC-PAY-REF-XYZ',
            ],
        ], 200),
    ]);

    $response = $this->get(route('paystack.initialize', $invoice->uuid));

    $response->assertRedirect('https://checkout.paystack.com/0011223344');

    Http::assertSent(function ($request) {
        return $request->url() === 'https://api.paystack.co/transaction/initialize' &&
               $request->hasHeader('Authorization', 'Bearer sk_live_db_setting_custom_key_override_xyz');
    });
});
