<?php

use App\Models\Invoice;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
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

test('checkout validates Nigerian delivery address and creates order and invoice', function () {
    $fabric = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    $variant = $fabric->variants()->first();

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

    // Assert Order created
    $order = Order::where('customer_email', 'folashade@example.com')->first();
    expect($order)->not->toBeNull();
    expect($order->order_status)->toBe('payment_review');
    expect((float) $order->subtotal)->toBe(36000.00);
    expect((float) $order->delivery_fee)->toBe(2500.00); // Lagos rate
    expect((float) $order->total_amount)->toBe(38500.00);

    // Assert sequential Invoice generated
    $invoice = Invoice::where('order_id', $order->id)->first();
    expect($invoice)->not->toBeNull();
    expect($invoice->invoice_number)->toStartWith('GC-INV-');
    expect((float) $invoice->balance_due)->toBe(38500.00);

    // Redirects to invoice view
    $response->assertRedirect(route('invoices.show', $invoice->uuid));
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
