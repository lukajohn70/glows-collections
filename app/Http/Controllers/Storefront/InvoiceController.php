<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\PaymentReceipt;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    /**
     * Display the invoice view with payment options and transfer submission form.
     */
    public function show(string $uuid): Response
    {
        $invoice = Invoice::with([
            'order',
            'items',
            'payments' => function ($q) {
                $q->latest();
            },
            'bankTransferSubmissions' => function ($q) {
                $q->latest();
            },
            'receipts',
        ])
        ->where('uuid', $uuid)
        ->firstOrFail();

        $bankDetails = [
            'bank_name' => 'Zenith Bank PLC',
            'account_name' => 'Glows Collections Limited',
            'account_number' => '1223456789',
            'sort_code' => '057150013',
            'narration' => $invoice->invoice_number,
        ];

        return Inertia::render('Storefront/InvoiceView', [
            'invoice' => $invoice,
            'bankDetails' => $bankDetails,
        ]);
    }

    /**
     * Download the luxury brand A4 PDF invoice.
     */
    public function downloadPdf(string $uuid): HttpResponse
    {
        $invoice = Invoice::with(['order', 'items', 'payments'])
            ->where('uuid', $uuid)
            ->firstOrFail();

        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoice,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("{$invoice->invoice_number}.pdf");
    }

    /**
     * Generate & stream Dompdf official payment receipt.
     */
    public function downloadReceiptPdf(string $receiptNumber): HttpResponse
    {
        $receipt = PaymentReceipt::with(['invoice', 'payment', 'order'])
            ->where('receipt_number', $receiptNumber)
            ->firstOrFail();

        $pdf = Pdf::loadView('pdf.receipt', [
            'receipt' => $receipt,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("{$receipt->receipt_number}.pdf");
    }
}
