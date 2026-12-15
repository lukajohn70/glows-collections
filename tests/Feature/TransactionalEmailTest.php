<?php

use App\Actions\Payments\RecordVerifiedPaymentAction;
use App\Mail\InvoiceGeneratedMailable;
use App\Mail\OrderPlacedMailable;
use App\Mail\PaymentReceiptMailable;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\PendingCheckout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

beforeEach(function () {
    Mail::fake();
});

test('placing an order via checkout automatically sends OrderPlacedMailable with PDF invoice', function () {
    $product = Product::create([
        'name' => 'Royal Emerald Boubou Dress',
        'slug' => 'royal-emerald-boubou-' . Str::random(5),
        'sku' => 'GC-PROD-EM-BOUBOU-' . Str::random(4),
        'division' => 'women',
        'product_type' => 'boubou',
        'base_price' => 45000.00,
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => 'GC-TEST-EM-BOUBOU-' . Str::random(4),
        'size' => 'Free Size',
        'color' => 'Emerald Green',
        'stock_quantity' => 10.00,
        'is_active' => true,
    ]);

    // Add item to cart session
    $this->post(route('cart.store'), [
        'product_id' => $product->id,
        'variant_id' => $variant->id,
        'quantity' => 1,
    ]);

    // Checkout
    $response = $this->post(route('checkout.store'), [
        'customer_name' => 'Amina Mohammed',
        'customer_email' => 'amina.mohammed@example.com',
        'customer_phone' => '08031234567',
        'delivery_state' => 'Kaduna',
        'delivery_city' => 'Kaduna North',
        'delivery_address' => '14 Alkali Road',
        'payment_method' => 'paystack',
    ]);

    $response->assertSessionHasNoErrors();

    $pending = PendingCheckout::where('customer_email', 'amina.mohammed@example.com')->latest()->firstOrFail();

    // Order confirmation email must NOT go out until payment clears
    Mail::assertNotSent(OrderPlacedMailable::class);

    $this->get(route('paystack.simulate', [
        'pending_uuid' => $pending->uuid,
        'reference' => 'GC-PAY-EMAIL-1',
    ]));

    // Verify OrderPlacedMailable was sent to customer email once paid
    Mail::assertSent(OrderPlacedMailable::class, function ($mail) {
        return $mail->hasTo('amina.mohammed@example.com') &&
               str_contains($mail->envelope()->subject, 'Order Confirmation & Invoice') &&
               count($mail->attachments()) === 1;
    });
});

test('verifying a payment automatically sends PaymentReceiptMailable with PDF receipt', function () {
    $invoice = Invoice::create([
        'uuid' => (string) Str::uuid(),
        'invoice_number' => 'GC-INV-2026-TEST01',
        'customer_name' => 'Zainab Bello',
        'customer_email' => 'zainab.bello@example.com',
        'customer_phone' => '08078043667',
        'currency' => 'NGN',
        'subtotal' => 60000.00,
        'delivery_fee' => 2000.00,
        'total_amount' => 62000.00,
        'amount_paid' => 0.00,
        'balance_due' => 62000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    InvoiceItem::create([
        'invoice_id' => $invoice->id,
        'description_snapshot' => 'Bespoke Pleated Metallic Skirt',
        'quantity' => 1,
        'unit_price' => 60000.00,
        'line_total' => 60000.00,
    ]);

    $action = app(RecordVerifiedPaymentAction::class);
    $action->execute(
        invoice: $invoice,
        amount: 62000.00,
        paymentMethod: 'bank_transfer',
        transactionReference: 'ZENITH-REF-' . Str::random(8)
    );

    // Verify PaymentReceiptMailable was sent to customer email
    Mail::assertSent(PaymentReceiptMailable::class, function ($mail) {
        return $mail->hasTo('zainab.bello@example.com') &&
               str_contains($mail->envelope()->subject, 'Official Payment Receipt') &&
               count($mail->attachments()) === 1;
    });
});

test('customer can trigger invoice email via public invoice link', function () {
    $invoice = Invoice::create([
        'uuid' => (string) Str::uuid(),
        'invoice_number' => 'GC-INV-2026-TEST02',
        'customer_name' => 'Chinedu Eze',
        'customer_email' => 'chinedu@example.com',
        'customer_phone' => '08099887766',
        'currency' => 'NGN',
        'subtotal' => 35000.00,
        'delivery_fee' => 2500.00,
        'total_amount' => 37500.00,
        'amount_paid' => 0.00,
        'balance_due' => 37500.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    InvoiceItem::create([
        'invoice_id' => $invoice->id,
        'description_snapshot' => 'Embroidered Senator Kaftan',
        'quantity' => 1,
        'unit_price' => 35000.00,
        'line_total' => 35000.00,
    ]);

    $response = $this->post(route('invoices.email', $invoice->uuid), [
        'email' => 'chinedu.alt@example.com',
    ]);

    $response->assertSessionHas('success');

    Mail::assertSent(InvoiceGeneratedMailable::class, function ($mail) {
        return $mail->hasTo('chinedu.alt@example.com') &&
               str_contains($mail->envelope()->subject, 'GC-INV-2026-TEST02');
    });
});

test('admin can resend invoice email with PDF attachment', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $invoice = Invoice::create([
        'uuid' => (string) Str::uuid(),
        'invoice_number' => 'GC-INV-2026-TEST03',
        'customer_name' => 'Halima Yusuf',
        'customer_email' => 'halima@example.com',
        'customer_phone' => '08011223344',
        'currency' => 'NGN',
        'subtotal' => 50000.00,
        'delivery_fee' => 3500.00,
        'total_amount' => 53500.00,
        'amount_paid' => 0.00,
        'balance_due' => 53500.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    InvoiceItem::create([
        'invoice_id' => $invoice->id,
        'description_snapshot' => 'Pre-Tied Royal Auto-Gele',
        'quantity' => 1,
        'unit_price' => 50000.00,
        'line_total' => 50000.00,
    ]);

    $response = $this->actingAs($admin)->post(route('admin.invoices.resend-email', $invoice->id));

    $response->assertSessionHas('success');

    Mail::assertSent(InvoiceGeneratedMailable::class, function ($mail) {
        return $mail->hasTo('halima@example.com') &&
               str_contains($mail->envelope()->subject, 'GC-INV-2026-TEST03');
    });
});
