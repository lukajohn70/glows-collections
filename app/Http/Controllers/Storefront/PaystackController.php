<?php

namespace App\Http\Controllers\Storefront;

use App\Actions\Payments\RecordVerifiedPaymentAction;
use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\PaymentTransaction;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaystackController extends Controller
{
    public function __construct(
        protected RecordVerifiedPaymentAction $recordPaymentAction
    ) {}

    /**
     * Initialize a Paystack online payment transaction.
     */
    public function initialize(string $uuid): RedirectResponse
    {
        $invoice = Invoice::where('uuid', $uuid)->firstOrFail();

        if ((float) $invoice->balance_due <= 0) {
            return redirect()->route('invoices.show', $invoice->uuid)
                ->with('success', 'This invoice has already been fully paid.');
        }

        $secretKey = $this->getSecretKey();
        $reference = 'GC-PAY-' . strtoupper(uniqid());
        $amountInKobo = (int) round(((float) $invoice->balance_due) * 100);

        // Record initial payment transaction attempt
        PaymentTransaction::create([
            'gateway' => 'paystack',
            'gateway_reference' => $reference,
            'amount' => (float) $invoice->balance_due,
            'currency' => 'NGN',
            'transaction_status' => 'initialized',
        ]);

        // If no secret key is provided in local/testing dev environments, simulate Paystack gateway
        if (empty($secretKey) || str_starts_with($secretKey, 'dummy') || $secretKey === 'sk_test_placeholder') {
            if (app()->environment(['local', 'testing'])) {
                return redirect()->route('paystack.simulate', [
                    'reference' => $reference,
                    'uuid' => $invoice->uuid,
                ]);
            }

            return redirect()->route('invoices.show', $invoice->uuid)
                ->with('error', 'Online Paystack checkout is currently awaiting live credentials. Please use Bank Transfer or contact the atelier.');
        }

        try {
            $response = Http::withToken($secretKey)
                ->post('https://api.paystack.co/transaction/initialize', [
                    'email' => $invoice->customer_email,
                    'amount' => $amountInKobo,
                    'reference' => $reference,
                    'callback_url' => route('paystack.callback'),
                    'metadata' => [
                        'invoice_id' => $invoice->id,
                        'invoice_number' => $invoice->invoice_number,
                        'customer_name' => $invoice->customer_name,
                    ],
                ]);

            $body = $response->json();

            if ($response->successful() && isset($body['data']['authorization_url'])) {
                return redirect()->away($body['data']['authorization_url']);
            }

            return redirect()->route('invoices.show', $invoice->uuid)
                ->withErrors(['paystack' => $body['message'] ?? 'Could not initialize Paystack transaction.']);
        } catch (\Exception $e) {
            Log::error('Paystack initialization error: ' . $e->getMessage());
            return redirect()->route('invoices.show', $invoice->uuid)
                ->withErrors(['paystack' => 'Failed to connect to payment gateway. Please try bank transfer or retry.']);
        }
    }

    /**
     * Handle Paystack return callback.
     */
    public function callback(Request $request): RedirectResponse
    {
        $reference = $request->query('reference');
        if (! $reference) {
            return redirect()->route('home')->with('error', 'Missing transaction reference.');
        }

        $secretKey = $this->getSecretKey();

        if (! empty($secretKey) && ! str_starts_with($secretKey, 'dummy')) {
            try {
                $response = Http::withToken($secretKey)
                    ->get("https://api.paystack.co/transaction/verify/{$reference}");

                $body = $response->json();

                if ($response->successful() && ($body['data']['status'] ?? '') === 'success') {
                    $currency = strtoupper((string) ($body['data']['currency'] ?? 'NGN'));
                    if ($currency !== 'NGN') {
                        return redirect()->route('home')->with('error', 'Unsupported payment currency.');
                    }

                    $metadata = $body['data']['metadata'] ?? [];
                    $invoiceId = $metadata['invoice_id'] ?? null;
                    $amountPaid = (float) ($body['data']['amount'] / 100);

                    $invoice = $invoiceId ? Invoice::find($invoiceId) : null;
                    if ($invoice) {
                        $this->recordPaymentAction->execute(
                            invoice: $invoice,
                            amount: $amountPaid,
                            paymentMethod: 'paystack',
                            transactionReference: $reference,
                            notes: 'Verified automatically via Paystack redirect callback.'
                        );

                        return redirect()->route('invoices.show', $invoice->uuid)
                            ->with('success', 'Payment successful! Your official receipt has been issued.');
                    }
                }
            } catch (\Exception $e) {
                Log::error('Paystack callback error: ' . $e->getMessage());
            }
        }

        return redirect()->route('home')->with('error', 'Unable to verify payment.');
    }

    /**
     * Simulated test gateway for local testing without requiring live Paystack credentials.
     */
    public function simulate(Request $request): RedirectResponse
    {
        abort_unless(app()->environment(['local', 'testing']), 404);

        $reference = $request->query('reference');
        $uuid = $request->query('uuid');

        $invoice = Invoice::where('uuid', $uuid)->firstOrFail();

        $this->recordPaymentAction->execute(
            invoice: $invoice,
            amount: (float) $invoice->balance_due,
            paymentMethod: 'paystack',
            transactionReference: $reference ?? ('SIM-' . strtoupper(uniqid())),
            notes: 'Verified via Paystack Simulated Test Gateway (Local Dev).'
        );

        return redirect()->route('invoices.show', $invoice->uuid)
            ->with('success', 'Payment verified successfully! Receipt generated.');
    }

    /**
     * Secure Webhook listener with HMAC SHA512 signature validation.
     */
    public function webhook(Request $request)
    {
        $secretKey = $this->getSecretKey();
        $signature = $request->header('X-Paystack-Signature');
        $payload = $request->getContent();

        // Validate mandatory webhook secret and constant-time HMAC SHA512 signature
        $computedSignature = $secretKey ? hash_hmac('sha512', $payload, $secretKey) : '';
        if (empty($secretKey) || empty($signature) || ! hash_equals($computedSignature, (string) $signature)) {
            return response()->json(['message' => 'Invalid signature'], 400);
        }

        $event = json_decode($payload, true);
        if (($event['event'] ?? '') === 'charge.success') {
            $data = $event['data'] ?? [];
            $reference = $data['reference'] ?? null;
            $amount = (float) (($data['amount'] ?? 0) / 100);
            $invoiceId = $data['metadata']['invoice_id'] ?? null;

            if ($invoiceId && $reference) {
                $invoice = Invoice::find($invoiceId);
                if ($invoice) {
                    $this->recordPaymentAction->execute(
                        invoice: $invoice,
                        amount: $amount,
                        paymentMethod: 'paystack',
                        transactionReference: $reference,
                        notes: 'Verified via Paystack Webhook event.'
                    );
                }
            }
        }

        return response()->json(['status' => 'processed'], 200);
    }

    /**
     * Resolve Paystack secret key with priority on database settings console override.
     */
    protected function getSecretKey(): ?string
    {
        return Setting::get('paystack_secret_key') ?: config('services.paystack.secret_key', env('PAYSTACK_SECRET_KEY'));
    }

    /**
     * Resolve Paystack public key with priority on database settings console override.
     */
    protected function getPublicKey(): ?string
    {
        return Setting::get('paystack_public_key') ?: config('services.paystack.public_key', env('PAYSTACK_PUBLIC_KEY'));
    }
}
