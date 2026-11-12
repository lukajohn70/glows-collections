<?php

use App\Models\BankTransferSubmission;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('admin can access dashboard and view financial metrics', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $response = $this->actingAs($admin)->get(route('admin.dashboard'));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Admin/Dashboard')
            ->has('metrics')
            ->has('recentInvoices')
            ->has('pendingTransfers')
    );
});

test('admin can verify a pending bank transfer submission and generate receipt', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-2026-666666',
        'customer_name' => 'Mrs. Folashade A.',
        'customer_email' => 'folashade@example.com',
        'customer_phone' => '08099998888',
        'currency' => 'NGN',
        'subtotal' => 100000.00,
        'delivery_fee' => 5000.00,
        'discount_amount' => 0.00,
        'tax_amount' => 0.00,
        'total_amount' => 105000.00,
        'amount_paid' => 0.00,
        'balance_due' => 105000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    $submission = BankTransferSubmission::create([
        'invoice_id' => $invoice->id,
        'amount_submitted' => 105000.00,
        'transfer_date' => now()->toDateString(),
        'sender_name' => 'Folashade Adeleke',
        'bank_name' => 'Zenith Bank',
        'session_reference' => 'ZEN-REF-9988776655',
        'verification_status' => 'submitted',
    ]);

    $response = $this->actingAs($admin)->post(route('admin.bank_transfers.verify', $submission->id), [
        'amount_accepted' => 105000.00,
        'notes' => 'Funds confirmed on Zenith Bank portal.',
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    $submission->refresh();
    expect($submission->verification_status)->toBe('verified');
    expect($submission->reviewed_by)->toBe($admin->id);

    $invoice->refresh();
    expect((float) $invoice->amount_paid)->toBe(105000.00);
    expect((float) $invoice->balance_due)->toBe(0.00);
    expect($invoice->status)->toBe('paid');

    // Official receipt issued
    $receipt = $invoice->receipts()->first();
    expect($receipt)->not->toBeNull();
    expect((float) $receipt->amount_received)->toBe(105000.00);
});

test('admin can create an assisted invoice for a WhatsApp customer', function () {
    $admin = User::where('email', 'admin@glowscollections.com')->first();

    $response = $this->actingAs($admin)->post(route('admin.invoices.store'), [
        'customer_name' => 'Chief Olusegun Obasanjo',
        'customer_email' => 'olusegun@example.com',
        'customer_phone' => '08033333333',
        'delivery_address' => 'Abeokuta, Ogun State',
        'delivery_fee' => 4500.00,
        'discount_amount' => 5000.00,
        'invoice_type' => 'admin_assisted',
        'due_date' => now()->addDays(5)->toDateString(),
        'notes' => 'Custom Senator kaftan and matching auto-gele for chieftaincy title.',
        'items' => [
            [
                'description' => 'Custom Chieftaincy Kaftan with Gold Embroidery',
                'sku' => 'GC-CUST-KAF-001',
                'quantity' => 1,
                'unit_price' => 120000.00,
            ],
            [
                'description' => 'Raw Silk Fabric (3 Metres)',
                'sku' => 'GC-FAB-SILK-001',
                'quantity' => 3,
                'unit_price' => 18000.00,
            ],
        ],
    ]);

    $response->assertSessionHasNoErrors();

    $invoice = Invoice::where('customer_email', 'olusegun@example.com')->first();
    expect($invoice)->not->toBeNull();
    expect($invoice->invoice_type)->toBe('admin_assisted');
    expect($invoice->invoice_number)->toStartWith('GC-INV-');
    // subtotal = 120000 + 54000 = 174000; total = 174000 + 4500 - 5000 = 173500
    expect((float) $invoice->subtotal)->toBe(174000.00);
    expect((float) $invoice->total_amount)->toBe(173500.00);
    expect((float) $invoice->balance_due)->toBe(173500.00);
    expect($invoice->items)->toHaveCount(2);

    $response->assertRedirect(route('invoices.show', $invoice->uuid));
});
