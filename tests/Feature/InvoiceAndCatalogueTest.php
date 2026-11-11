<?php

use App\Actions\Invoices\GenerateInvoiceSequenceAction;
use App\Models\Category;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('invoice sequence generates safe gapless sequential numbers', function () {
    $action = new GenerateInvoiceSequenceAction();
    $year = (int) date('Y');

    $inv1 = $action->execute($year);
    $inv2 = $action->execute($year);

    expect($inv1)->toBe(sprintf('GC-INV-%04d-000001', $year));
    expect($inv2)->toBe(sprintf('GC-INV-%04d-000002', $year));
});

test('products support decimal length stock for fabrics', function () {
    $category = Category::where('slug', 'fabrics-materials')->first();
    expect($category)->not->toBeNull();

    $fabricProduct = Product::where('slug', 'pure-italian-raw-silk-brocade-per-metre')->first();
    expect($fabricProduct)->not->toBeNull();

    $variant = $fabricProduct->variants()->first();
    expect((float) $variant->stock_quantity)->toBe(85.50);
});

test('invoice recalculateBalance strictly derives amount_paid and balance_due from verified payments', function () {
    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-TEST-0001',
        'customer_name' => 'Alhaji Musa Danjuma',
        'customer_email' => 'musa@example.com',
        'customer_phone' => '08012345678',
        'currency' => 'NGN',
        'subtotal' => 150000.00,
        'delivery_fee' => 5000.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 155000.00,
        'amount_paid' => 0.00,
        'balance_due' => 155000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(7),
    ]);

    expect((float) $invoice->balance_due)->toBe(155000.00);
    expect($invoice->status)->toBe('unpaid');

    // First partial payment verified
    Payment::create([
        'invoice_id' => $invoice->id,
        'payment_method' => 'bank_transfer',
        'amount' => 55000.00,
        'currency' => 'NGN',
        'transaction_reference' => 'TXN-TEST-PARTIAL-1',
        'payment_date' => now(),
        'verification_status' => 'verified',
    ]);

    $invoice->recalculateBalance();
    $invoice->refresh();

    expect((float) $invoice->amount_paid)->toBe(55000.00);
    expect((float) $invoice->balance_due)->toBe(100000.00);
    expect($invoice->status)->toBe('partially_paid');

    // Second payment completes balance
    Payment::create([
        'invoice_id' => $invoice->id,
        'payment_method' => 'paystack',
        'amount' => 100000.00,
        'currency' => 'NGN',
        'transaction_reference' => 'TXN-TEST-FULL-2',
        'payment_date' => now(),
        'verification_status' => 'verified',
    ]);

    $invoice->recalculateBalance();
    $invoice->refresh();

    expect((float) $invoice->amount_paid)->toBe(155000.00);
    expect((float) $invoice->balance_due)->toBe(0.00);
    expect($invoice->status)->toBe('paid');
});

test('shipping zones resolve accurate regional rates across Nigeria', function () {
    $lagosRate = ShippingZone::findRateForState('Lagos');
    expect($lagosRate)->not->toBeNull();
    expect((float) $lagosRate->base_rate)->toBe(2500.00);

    $abujaRate = ShippingZone::findRateForState('Abuja');
    expect($abujaRate)->not->toBeNull();
    expect((float) $abujaRate->base_rate)->toBe(5000.00);
});
