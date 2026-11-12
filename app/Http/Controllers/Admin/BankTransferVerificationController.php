<?php

namespace App\Http\Controllers\Admin;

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
        protected RecordVerifiedPaymentAction $recordPaymentAction
    ) {}

    /**
     * Display the Bank Transfer verification queue.
     */
    public function index(Request $request): Response
    {
        $status = $request->input('status', 'submitted');

        $query = BankTransferSubmission::with(['invoice', 'order', 'reviewer']);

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
        $submission = BankTransferSubmission::with('invoice')->findOrFail($id);

        $validated = $request->validate([
            'amount_accepted' => 'required|numeric|min:1',
            'notes' => 'nullable|string|max:500',
        ]);

        $amountAccepted = (float) $validated['amount_accepted'];

        // Record verified payment in financial ledger
        $this->recordPaymentAction->execute(
            invoice: $submission->invoice,
            amount: $amountAccepted,
            paymentMethod: 'bank_transfer',
            transactionReference: $submission->session_reference,
            verifiedBy: $request->user()?->id,
            notes: $validated['notes'] ?? "Verified by admin against Zenith Bank statement."
        );

        $submission->update([
            'verification_status' => 'verified',
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        return back()->with('success', "Transfer verified successfully! ₦" . number_format($amountAccepted, 2) . " credited to invoice {$submission->invoice->invoice_number}. Official receipt generated.");
    }

    /**
     * Reject a fraudulent or unmatched bank transfer submission.
     */
    public function reject(Request $request, int $id): RedirectResponse
    {
        $submission = BankTransferSubmission::findOrFail($id);

        $validated = $request->validate([
            'rejection_reason' => 'required|string|max:500',
        ]);

        $submission->update([
            'verification_status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'],
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        return back()->with('success', 'Transfer submission rejected.');
    }
}
