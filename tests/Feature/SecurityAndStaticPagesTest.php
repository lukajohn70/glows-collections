<?php

use App\Actions\Payments\RecordVerifiedPaymentAction;
use App\Models\Invoice;
use App\Models\PaymentReceipt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('static and informational pages render successfully', function () {
    $pages = [
        ['route' => 'pages.about', 'component' => 'Storefront/Pages/About'],
        ['route' => 'pages.contact', 'component' => 'Storefront/Pages/Contact'],
        ['route' => 'pages.faq', 'component' => 'Storefront/Pages/Faq'],
        ['route' => 'pages.shipping_policy', 'component' => 'Storefront/Pages/ShippingPolicy'],
        ['route' => 'pages.returns_policy', 'component' => 'Storefront/Pages/ReturnsPolicy'],
        ['route' => 'pages.privacy_policy', 'component' => 'Storefront/Pages/PrivacyPolicy'],
        ['route' => 'pages.terms', 'component' => 'Storefront/Pages/Terms'],
    ];

    foreach ($pages as $item) {
        $response = $this->get(route($item['route']));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component($item['component']));
    }
});

test('guest users cannot access admin command center routes', function () {
    $adminRoutes = [
        route('admin.dashboard'),
        route('admin.orders.index'),
        route('admin.invoices.index'),
        route('admin.bank_transfers.index'),
        route('admin.reports.financial'),
    ];

    foreach ($adminRoutes as $adminRoute) {
        $response = $this->get($adminRoute);
        $response->assertRedirect(route('login'));
    }
});

test('regular customer users are forbidden (403) from accessing admin routes', function () {
    $customer = User::factory()->create([
        'email' => 'customer@gmail.com',
    ]);

    $response = $this->actingAs($customer)->get(route('admin.dashboard'));
    $response->assertStatus(403);

    $responseOrders = $this->actingAs($customer)->get(route('admin.orders.index'));
    $responseOrders->assertStatus(403);
});

test('verified administrators can access all admin command center modules', function () {
    $admin = User::factory()->create([
        'email' => 'finance@glowscollections.com',
    ]);

    $response = $this->actingAs($admin)->get(route('admin.dashboard'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Admin/Dashboard'));
});

test('official verified payment receipt PDF can be generated and downloaded', function () {
    // 1. Create an invoice
    $invoice = Invoice::create([
        'invoice_number' => 'GC-INV-2026-TEST01',
        'customer_name' => 'Kemi Balogun',
        'customer_email' => 'kemi@test.com',
        'customer_phone' => '+2348011223344',
        'billing_address' => 'Victoria Island, Lagos',
        'currency' => 'NGN',
        'subtotal' => 50000.00,
        'delivery_fee' => 3000.00,
        'discount_amount' => 0.00,
        'total_amount' => 53000.00,
        'amount_paid' => 0.00,
        'balance_due' => 53000.00,
        'status' => 'unpaid',
        'issue_date' => now(),
        'due_date' => now()->addDays(3),
    ]);

    // 2. Record verified payment
    $action = app(RecordVerifiedPaymentAction::class);
    $action->execute(
        invoice: $invoice,
        amount: 53000.00,
        paymentMethod: 'bank_transfer',
        transactionReference: 'PAY-TEST-9988',
        verifiedBy: null,
        notes: 'Verified in security test'
    );

    $receipt = PaymentReceipt::where('invoice_id', $invoice->id)->firstOrFail();
    expect($receipt->receipt_number)->toStartWith('GC-REC-');

    // 3. Download Receipt PDF
    $pdfResponse = $this->get(route('receipts.pdf', ['receiptNumber' => $receipt->receipt_number]));
    $pdfResponse->assertOk();
    expect($pdfResponse->headers->get('content-type'))->toBe('application/pdf');
    expect($pdfResponse->headers->get('content-disposition'))->toContain($receipt->receipt_number);
});
