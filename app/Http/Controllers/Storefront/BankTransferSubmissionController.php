<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\BankTransferSubmission;
use App\Models\Invoice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class BankTransferSubmissionController extends Controller
{
    /**
     * Store a customer's bank transfer submission and proof of payment.
     */
    public function store(Request $request, string $uuid): RedirectResponse
    {
        $invoice = Invoice::where('uuid', $uuid)->firstOrFail();

        $validated = $request->validate([
            'amount_submitted' => 'required|numeric|min:1',
            'transfer_date' => 'required|date',
            'sender_name' => 'required|string|max:255',
            'bank_name' => 'nullable|string|max:100',
            'session_reference' => 'required|string|max:100',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|mimetypes:image/jpeg,image/png,application/pdf|max:5120', // 5MB max
        ]);

        $proofPath = null;
        if ($request->hasFile('proof_file')) {
            $proofPath = $request->file('proof_file')->store('private/transfer_proofs', 'local');
        }

        BankTransferSubmission::create([
            'invoice_id' => $invoice->id,
            'order_id' => $invoice->order_id,
            'amount_submitted' => (float) $validated['amount_submitted'],
            'transfer_date' => $validated['transfer_date'],
            'sender_name' => $validated['sender_name'],
            'bank_name' => $validated['bank_name'] ?? null,
            'session_reference' => $validated['session_reference'],
            'proof_file_path' => $proofPath,
            'verification_status' => 'submitted',
        ]);

        // If associated with an early-stage order, mark it in payment_review without regressing fulfilled orders
        if ($invoice->order && ! in_array($invoice->order->order_status, ['processing', 'dispatched', 'delivered'], true)) {
            $invoice->order->update(['order_status' => 'payment_review']);
        }

        return back()->with('success', 'Thank you! Your payment details have been submitted. Our finance team will review the transaction against our bank statement and issue an official receipt.');
    }
}
