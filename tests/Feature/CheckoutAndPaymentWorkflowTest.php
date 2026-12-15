<?php

use App\Models\BankTransferSubmission;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PendingCheckout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('customer can add clothes and decimal fabric quantities to cart', function () {
    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();

    // Add 2.75 metres of fabric to the cart
    $response = $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 2.75,
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    // Verify cart session has 2.75 metres
    $cart = app(\App\Services\CartService::class)->getCart();
    expect($cart['items'])->toHaveCount(1);
    expect($cart['items'][0]['quantity'])->toBe(2.75);
    expect($cart['items'][0]['line_total'])->toBe(round(2.75 * 18000.00, 2));
});

test('checkout validates Nigerian delivery address and creates pending checkout before creating order', function () {
    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();
    $initialStock = (float) $variant->stock_quantity;

    // Add 2 metres
    $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 2.0,
    ]);

    // Checkout with Lagos delivery address and bank transfer
    $response = $this->post(route('checkout.store'), [
        'customer_name' => 'Mrs. Folashade Adeleke',
        'customer_email' => 'folashade@example.com',
        'customer_phone' => '08022223333',
        'delivery_state' => 'Lagos',
        'delivery_lga' => 'Eti-Osa',
        'delivery_city' => 'Lekki Phase 1',
        'delivery_address' => 'Plot 12 Admiralty Way',
        'delivery_landmark' => 'Near Ebeano Supermarket',
        'payment_method' => 'bank_transfer',
    ]);

    $response->assertSessionHasNoErrors();

    // No Order or Invoice should exist yet, and stock remains untouched until payment completes
    expect(Order::where('customer_email', 'folashade@example.com')->exists())->toBeFalse();
    expect(Invoice::where('customer_email', 'folashade@example.com')->exists())->toBeFalse();
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock);

    // PendingCheckout created and routed to pre-order payment screen
    $pending = PendingCheckout::where('customer_email', 'folashade@example.com')->first();
    expect($pending)->not->toBeNull();
    expect($pending->status)->toBe('awaiting_payment');
    expect((float) $pending->subtotal)->toBe(36000.00);
    expect((float) $pending->delivery_fee)->toBe(2500.00); // Lagos rate
    expect((float) $pending->total_amount)->toBe(38500.00);

    $response->assertRedirect(route('checkout.payment', $pending->uuid));
});

test('completing paystack payment on pending checkout finalizes order, invoice, receipt, stock, and clears cart', function () {
    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();
    $initialStock = (float) $variant->stock_quantity;

    $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 2.0,
    ]);

    $response = $this->post(route('checkout.store'), [
        'customer_name' => 'Chief Oluwatobi Ade',
        'customer_email' => 'oluwatobi@example.com',
        'customer_phone' => '08099990000',
        'delivery_state' => 'Lagos',
        'delivery_city' => 'Victoria Island',
        'delivery_address' => '24 Adeola Odeku Street',
        'payment_method' => 'paystack',
    ]);

    $pending = PendingCheckout::where('customer_email', 'oluwatobi@example.com')->firstOrFail();
    $response->assertRedirect(route('paystack.initialize_checkout', ['pendingUuid' => $pending->uuid]));

    // Still no Order or stock deduction before Paystack verification
    expect(Order::where('customer_email', 'oluwatobi@example.com')->exists())->toBeFalse();
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock);

    // Complete Paystack payment simulation
    $payResponse = $this->get(route('paystack.simulate', [
        'pending_uuid' => $pending->uuid,
        'reference' => 'GC-PAY-FIRST-9001',
    ]));

    $pending->refresh();
    expect($pending->status)->toBe('completed');
    expect($pending->order_id)->not->toBeNull();
    expect($pending->invoice_id)->not->toBeNull();

    $order = $pending->order;
    $invoice = $pending->invoice;
    expect($order->order_status)->toBe('processing');
    expect($invoice->status)->toBe('paid');
    expect((float) $invoice->amount_paid)->toBe(38500.00);
    expect($invoice->receipts()->count())->toBe(1);
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock - 2.0);
    expect(app(\App\Services\CartService::class)->getCart()['items'])->toBeEmpty();

    $payResponse->assertRedirect(route('invoices.show', $invoice->uuid));
});

test('pre-order bank transfer verification finalizes order while rejection keeps stock untouched', function () {
    Storage::fake('local');

    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();
    $initialStock = (float) $variant->stock_quantity;

    $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 2.0,
    ]);

    $this->post(route('checkout.store'), [
        'customer_name' => 'Hajiya Mariam',
        'customer_email' => 'mariam@example.com',
        'customer_phone' => '08011112222',
        'delivery_state' => 'Lagos',
        'delivery_city' => 'Ikoyi',
        'delivery_address' => '10 Bourdillon Road',
        'payment_method' => 'bank_transfer',
    ]);

    $pending = PendingCheckout::where('customer_email', 'mariam@example.com')->firstOrFail();

    // Customer uploads bank transfer proof BEFORE any Order/Invoice is created
    $proofResponse = $this->post(route('checkout.bank_transfer', $pending->uuid), [
        'amount_submitted' => 38500.00,
        'transfer_date' => now()->toDateString(),
        'sender_name' => 'Mariam Bello',
        'bank_name' => 'GTBank',
        'session_reference' => 'PREORDER-NIP-1001',
        'proof_file' => UploadedFile::fake()->image('proof.png'),
    ]);

    $proofResponse->assertSessionHasNoErrors();
    $proofResponse->assertRedirect(route('checkout.payment', $pending->uuid));

    $submission = BankTransferSubmission::where('pending_checkout_id', $pending->id)->firstOrFail();
    expect($submission->invoice_id)->toBeNull();
    expect($pending->fresh()->status)->toBe('pending_verification');
    expect(Order::where('customer_email', 'mariam@example.com')->exists())->toBeFalse();
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock);

    // Admin verifies transfer -> now Order, Invoice, Receipt, and stock deduction run
    $admin = User::factory()->create(['is_admin' => true]);
    $verifyResponse = $this->actingAs($admin)->post(route('admin.bank_transfers.verify', $submission->id), [
        'amount_accepted' => 38500.00,
        'notes' => 'Confirmed cleared on corporate Zenith statement.',
    ]);

    $verifyResponse->assertSessionHasNoErrors();
    $pending->refresh();
    $submission->refresh();

    expect($pending->status)->toBe('completed');
    expect($submission->verification_status)->toBe('verified');
    expect($submission->invoice_id)->not->toBeNull();
    expect($submission->order_id)->not->toBeNull();
    expect($pending->invoice->status)->toBe('paid');
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock - 2.0);
});

test('rejecting pre-order bank transfer keeps order uncreated and stock untouched', function () {
    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();
    $initialStock = (float) $variant->stock_quantity;

    $this->post(route('cart.store'), [
        'variant_id' => $variant->id,
        'quantity' => 1.0,
    ]);

    $this->post(route('checkout.store'), [
        'customer_name' => 'Fake Transfer User',
        'customer_email' => 'fake.transfer@example.com',
        'customer_phone' => '08044445555',
        'delivery_state' => 'Lagos',
        'delivery_city' => 'Ikeja',
        'delivery_address' => '5 Allen Avenue',
        'payment_method' => 'bank_transfer',
    ]);

    $pending = PendingCheckout::where('customer_email', 'fake.transfer@example.com')->firstOrFail();
    $this->post(route('checkout.bank_transfer', $pending->uuid), [
        'amount_submitted' => 20500.00,
        'transfer_date' => now()->toDateString(),
        'sender_name' => 'Fake Transfer',
        'session_reference' => 'FAKE-REF-999',
    ]);

    $submission = BankTransferSubmission::where('pending_checkout_id', $pending->id)->firstOrFail();
    $admin = User::factory()->create(['is_admin' => true]);

    $this->actingAs($admin)->post(route('admin.bank_transfers.reject', $submission->id), [
        'rejection_reason' => 'No credit alert received.',
    ])->assertSessionHasNoErrors();

    expect($submission->fresh()->verification_status)->toBe('rejected');
    expect($pending->fresh()->status)->toBe('rejected');
    expect(Order::where('customer_email', 'fake.transfer@example.com')->exists())->toBeFalse();
    expect((float) $variant->fresh()->stock_quantity)->toBe($initialStock);
});

test('customer can submit bank transfer details and proof for verification', function () {
    Storage::fake('local');

    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-2026-999999',
        'customer_name' => 'Dr. Chidinma Okonkwo',
        'customer_email' => 'chidinma@example.com',
        'customer_phone' => '08033334444',
        'currency' => 'NGN',
        'subtotal' => 45000.00,
        'delivery_fee' => 5000.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 50000.00,
        'amount_paid' => 0.00,
        'balance_due' => 50000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    $fakeFile = UploadedFile::fake()->image('payment_receipt.png');

    $response = $this->post(route('invoices.bank_transfer', $invoice->uuid), [
        'amount_submitted' => 50000.00,
        'transfer_date' => now()->toDateString(),
        'sender_name' => 'Chidinma Okonkwo',
        'bank_name' => 'Access Bank',
        'session_reference' => 'REF0009918273645',
        'proof_file' => $fakeFile,
    ]);

    $response->assertSessionHasNoErrors();

    // Verify submission recorded
    $submission = $invoice->bankTransferSubmissions()->first();
    expect($submission)->not->toBeNull();
    expect((float) $submission->amount_submitted)->toBe(50000.00);
    expect($submission->verification_status)->toBe('submitted');
});

test('paystack test simulation verifies payment, updates invoice and creates receipt', function () {
    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-2026-888888',
        'customer_name' => 'Engr. Babatunde O.',
        'customer_email' => 'babatunde@example.com',
        'customer_phone' => '08055556666',
        'currency' => 'NGN',
        'subtotal' => 65000.00,
        'delivery_fee' => 2500.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 67500.00,
        'amount_paid' => 0.00,
        'balance_due' => 67500.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    $response = $this->get(route('paystack.simulate', [
        'uuid' => $invoice->uuid,
        'reference' => 'GC-PAY-TEST-REF-1234',
    ]));

    $response->assertRedirect(route('invoices.show', $invoice->uuid));

    $invoice->refresh();
    expect((float) $invoice->amount_paid)->toBe(67500.00);
    expect((float) $invoice->balance_due)->toBe(0.00);
    expect($invoice->status)->toBe('paid');

    // Receipt issued
    $receipt = $invoice->receipts()->first();
    expect($receipt)->not->toBeNull();
    expect($receipt->receipt_number)->toStartWith('GC-REC-');
    expect((float) $receipt->amount_received)->toBe(67500.00);
});

test('invoice PDF download generates clean A4 document', function () {
    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-2026-777777',
        'customer_name' => 'Chief Adeyemi',
        'customer_email' => 'adeyemi@example.com',
        'customer_phone' => '08077778888',
        'currency' => 'NGN',
        'subtotal' => 80000.00,
        'delivery_fee' => 4500.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 84500.00,
        'amount_paid' => 0.00,
        'balance_due' => 84500.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    $response = $this->get(route('invoices.pdf', $invoice->uuid));

    $response->assertOk();
    expect($response->headers->get('content-type'))->toBe('application/pdf');
});
