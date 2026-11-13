<?php

namespace App\Actions\Payments;

use App\Mail\PaymentReceiptMailable;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentReceipt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class RecordVerifiedPaymentAction
{
    /**
     * Records a verified payment, recalculates the invoice balance,
     * advances the order status, and generates an official receipt.
     */
    public function execute(
        Invoice $invoice,
        float $amount,
        string $paymentMethod,
        string $transactionReference,
        ?int $verifiedBy = null,
        ?string $notes = null
    ): Payment {
        $receipt = null;

        $payment = DB::transaction(function () use ($invoice, $amount, $paymentMethod, $transactionReference, $verifiedBy, $notes, &$receipt) {
            // 1. Prevent duplicate payments on the same transaction reference
            $existingPayment = Payment::where('transaction_reference', $transactionReference)->first();
            if ($existingPayment) {
                return $existingPayment;
            }

            // 2. Create verified Payment record
            $payment = Payment::create([
                'invoice_id' => $invoice->id,
                'order_id' => $invoice->order_id,
                'payment_method' => $paymentMethod,
                'amount' => $amount,
                'currency' => $invoice->currency ?? 'NGN',
                'transaction_reference' => $transactionReference,
                'payment_date' => now(),
                'verification_status' => 'verified',
                'verified_by' => $verifiedBy,
                'verified_at' => now(),
                'notes' => $notes,
            ]);

            // 3. Recalculate Invoice balance ledger
            $invoice->recalculateBalance();

            // 4. Generate Official Payment Receipt (GC-REC-YYYY-XXXXXX)
            $year = (int) date('Y');
            $receiptCount = PaymentReceipt::whereYear('issued_at', $year)->count() + 1;
            $receiptNumber = sprintf('GC-REC-%04d-%06d', $year, $receiptCount);

            $receipt = PaymentReceipt::create([
                'receipt_number' => $receiptNumber,
                'payment_id' => $payment->id,
                'invoice_id' => $invoice->id,
                'order_id' => $invoice->order_id,
                'amount_received' => $amount,
                'balance_remaining' => (float) $invoice->balance_due,
                'issued_at' => now(),
            ]);

            // 5. Update Order status if associated
            if ($invoice->order) {
                if ((float) $invoice->balance_due <= 0) {
                    $invoice->order->update(['order_status' => 'processing']);
                } else {
                    $invoice->order->update(['order_status' => 'confirmed']);
                }
            }

            return $payment;
        });

        // 6. Automatically dispatch Official Payment Receipt Email with A4 PDF attachment
        if ($receipt) {
            $customerEmail = $invoice->customer_email ?? $invoice->order?->customer_email;
            if ($customerEmail) {
                try {
                    Mail::to($customerEmail)->send(new PaymentReceiptMailable($receipt));
                } catch (\Throwable $e) {
                    Log::warning("Payment receipt email could not be sent: {$e->getMessage()}");
                }
            }
        }

        return $payment;
    }
}
