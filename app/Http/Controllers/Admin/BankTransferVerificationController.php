<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Checkout\FinalizePaidCheckoutAction;
use App\Actions\Payments\RecordVerifiedPaymentAction;
use App\Http\Controllers\Controller;
use App\Models\BankTransferSubmission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BankTransferVerificationController extends Controller
{
    public function __construct(
        protected RecordVerifiedPaymentAction $recordPaymentAction,
        protected FinalizePaidCheckoutAction $finalizeCheckoutAction
    ) {}

    /**
     * Display the Bank Transfer verification queue.
     */
    public function index(Request $request): Response
    {
        $status = $request->input('status', 'submitted');

        $query = BankTransferSubmission::with(['invoice', 'order', 'pendingCheckout', 'reviewer']);

        if ($status !== 'all') {
            $query->where('verification_status', $status);
        }

        $submissions = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('Admin/BankTransfers/Index', [
            'submissions' => $submissions,
            'currentStatus' => $status,
        ]);
    }

    /**
     * Verify a submitted bank transfer against actual bank funds.
     */
    public function verify(Request $request, int $id): RedirectResponse
    {
        $submission = BankTransferSubmission::with(['invoice', 'pendingCheckout'])->findOrFail($id);

        $validated = $request->validate([
            'amount_accepted' => 'required|numeric|min:1',
            'notes' => 'nullable|string|max:500',
        ]);

        $amountAccepted = (float) $validated['amount_accepted'];
        $notes = $validated['notes'] ?? 'Verified by admin against corporate bank statement.';

        if ($submission->pendingCheckout && ! $submission->invoice) {
            $result = $this->finalizeCheckoutAction->execute(
                pendingCheckout: $submission->pendingCheckout,
                amountPaid: $amountAccepted,
                paymentMethod: 'bank_transfer',
                transactionReference: $submission->session_reference,
                verifiedBy: $request->user()?->id,
                notes: $notes
            );
            $invoice = $result['invoice'];
        } else {
            $invoice = $submission->invoice;
            $this->recordPaymentAction->execute(
                invoice: $invoice,
                amount: $amountAccepted,
                paymentMethod: 'bank_transfer',
                transactionReference: $submission->session_reference,
                verifiedBy: $request->user()?->id,
                notes: $notes
            );
        }

        $submission->update([
            'verification_status' => 'verified',
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        return back()->with(
            'success',
            "Transfer verified! ₦" . number_format($amountAccepted, 2) . " credited to invoice {$invoice->invoice_number}. Order & official receipt confirmed."
        );
    }

    /**
     * Reject a fraudulent or unmatched bank transfer submission.
     */
    public function reject(Request $request, int $id): RedirectResponse
    {
        $submission = BankTransferSubmission::with('pendingCheckout')->findOrFail($id);

        $validated = $request->validate([
            'rejection_reason' => 'required|string|max:500',
        ]);

        $submission->update([
            'verification_status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'],
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        if ($submission->pendingCheckout && $submission->pendingCheckout->status !== 'completed') {
            $submission->pendingCheckout->update(['status' => 'rejected']);
        }

        return back()->with('success', 'Transfer submission rejected. No order or stock was finalized.');
    }
}
