<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\OrderItem;
use App\Models\Payment;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Inertia\Inertia;
use Inertia\Response;

class FinancialReportController extends Controller
{
    /**
     * Display the financial analytics and payment channel reconciliation.
     */
    public function index(Request $request): Response
    {
        // 1. Channel Collections Reconciliation
        $paystackTotal = (float) Payment::where('verification_status', 'verified')
            ->where('payment_method', 'paystack')
            ->sum('amount');

        $bankTransferTotal = (float) Payment::where('verification_status', 'verified')
            ->where('payment_method', 'bank_transfer')
            ->sum('amount');

        $totalCollected = $paystackTotal + $bankTransferTotal;
        $totalInvoiced = (float) Invoice::sum('total_amount');
        $outstandingBalance = (float) Invoice::whereIn('status', ['unpaid', 'partially_paid', 'overdue'])->sum('balance_due');

        // 2. Division Breakdown
        $divisionSales = OrderItem::with('product')
            ->get()
            ->groupBy(function ($item) {
                return $item->product?->division ?? 'other';
            })
            ->map(function ($items, $division) {
                return [
                    'division' => $division,
                    'total_revenue' => (float) $items->sum('line_total'),
                    'units_sold' => (float) $items->sum('quantity'),
                ];
            })
            ->values();

        // 3. Status Breakdown
        $statusCounts = Invoice::selectRaw('status, count(*) as count, sum(total_amount) as total')
            ->groupBy('status')
            ->get();

        return Inertia::render('Admin/Reports/Financial', [
            'metrics' => [
                'total_invoiced' => $totalInvoiced,
                'total_collected' => $totalCollected,
                'paystack_total' => $paystackTotal,
                'bank_transfer_total' => $bankTransferTotal,
                'outstanding_balance' => $outstandingBalance,
            ],
            'divisionSales' => $divisionSales,
            'statusCounts' => $statusCounts,
        ]);
    }

    /**
     * Export all invoices and financial records as CSV.
     */
    public function exportCsv(): StreamedResponse
    {
        $invoices = Invoice::with(['order', 'payments'])->latest()->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="glows_collections_financial_ledger_' . date('Y_m_d') . '.csv"',
        ];

        $callback = function () use ($invoices) {
            $handle = fopen('php://output', 'w');
            
            // CSV Header
            fputcsv($handle, [
                'Invoice Number',
                'Order Reference',
                'Customer Name',
                'Customer Email',
                'Customer Phone',
                'Currency',
                'Subtotal',
                'Delivery Fee',
                'Discount',
                'Total Invoiced',
                'Amount Paid',
                'Balance Due',
                'Status',
                'Issue Date',
                'Due Date',
            ]);

            foreach ($invoices as $inv) {
                fputcsv($handle, array_map([$this, 'sanitizeCsvCell'], [
                    $inv->invoice_number,
                    $inv->order?->order_number ?? 'N/A',
                    $inv->customer_name,
                    $inv->customer_email,
                    $inv->customer_phone,
                    $inv->currency,
                    $inv->subtotal,
                    $inv->delivery_fee,
                    $inv->discount_amount,
                    $inv->total_amount,
                    $inv->amount_paid,
                    $inv->balance_due,
                    strtoupper($inv->status),
                    $inv->issue_date ? $inv->issue_date->format('Y-m-d') : '',
                    $inv->due_date ? $inv->due_date->format('Y-m-d') : '',
                ]));
            }

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Neutralize spreadsheet formula injection characters in CSV exports.
     */
    protected function sanitizeCsvCell(mixed $value): mixed
    {
        if (! is_string($value) || $value === '') {
            return $value;
        }

        if (in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $value;
        }

        return $value;
    }
}
