<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BankTransferSubmission;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\Payment;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    /**
     * Display the Admin Invoices & Payments command center.
     */
    public function index(): Response
    {
        // Financial Metrics
        $totalInvoicesCount = Invoice::count();
        $totalInvoicedAmount = (float) Invoice::sum('total_amount');
        $totalCollectedAmount = (float) Payment::where('verification_status', 'verified')->sum('amount');
        $totalOutstandingBalance = (float) Invoice::whereIn('status', ['unpaid', 'partially_paid', 'overdue'])->sum('balance_due');

        $pendingTransfersCount = BankTransferSubmission::where('verification_status', 'submitted')->count();
        $ordersCount = Order::count();

        // Recent Invoices
        $recentInvoices = Invoice::with('order')
            ->latest()
            ->take(6)
            ->get();

        // Pending Bank Transfers
        $pendingTransfers = BankTransferSubmission::with(['invoice', 'pendingCheckout'])
            ->where('verification_status', 'submitted')
            ->latest()
            ->take(5)
            ->get();

        // Recent Verified Payments
        $recentPayments = Payment::with(['invoice', 'verifier'])
            ->where('verification_status', 'verified')
            ->latest('payment_date')
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'metrics' => [
                'total_invoices' => $totalInvoicesCount,
                'total_invoiced_amount' => $totalInvoicedAmount,
                'total_collected_amount' => $totalCollectedAmount,
                'total_outstanding_balance' => $totalOutstandingBalance,
                'pending_transfers_count' => $pendingTransfersCount,
                'total_orders' => $ordersCount,
            ],
            'recentInvoices' => $recentInvoices,
            'pendingTransfers' => $pendingTransfers,
            'recentPayments' => $recentPayments,
        ]);
    }
}
