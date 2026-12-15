<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\BankTransferSubmission;
use App\Models\LoyaltyAccount;
use App\Models\PendingCheckout;
use App\Models\ProductVariant;
use App\Models\Setting;
use App\Models\ShippingZone;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {}

    /**
     * Resolve corporate bank transfer settings dynamically.
     */
    protected function getBankDetails(): array
    {
        return [
            'bank_name' => Setting::get('bank_name', 'Zenith Bank PLC'),
            'account_name' => Setting::get('account_name', 'Glows Collections Limited'),
            'account_number' => Setting::get('account_number', '1223456789'),
            'sort_code' => Setting::get('sort_code', '057150013'),
            'instructions' => Setting::get('bank_instructions', 'Please include your Payment Reference as the transfer narration for swift verification.'),
        ];
    }

    /**
     * Display the checkout page.
     */
    public function index(Request $request): Response|RedirectResponse
    {
        $cart = $this->cartService->getCart();

        if (empty($cart['items'])) {
            return redirect()->route('cart.index')->with('error', 'Your shopping bag is empty.');
        }

        $zones = ShippingZone::where('is_active', true)->get();

        $loyaltyAccount = $request->user()
            ? LoyaltyAccount::getOrCreateForUser($request->user())
            : null;

        return Inertia::render('Storefront/Checkout', [
            'cart' => $cart,
            'zones' => $zones,
            'bankDetails' => $this->getBankDetails(),
            'loyaltyAccount' => $loyaltyAccount ? [
                'tier' => $loyaltyAccount->tier,
                'tier_label' => $loyaltyAccount->tier_label,
                'points_balance' => $loyaltyAccount->points_balance,
                'monetary_value' => $loyaltyAccount->monetary_value,
            ] : null,
        ]);
    }

    /**
     * Validate checkout details and stage a PendingCheckout intent so payment happens
     * BEFORE any Order/Invoice is created or inventory is deducted.
     */
    public function store(Request $request): RedirectResponse
    {
        $cart = $this->cartService->getCart();

        if (empty($cart['items'])) {
            return redirect()->route('cart.index')->with('error', 'Your shopping bag is empty.');
        }

        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'required|email|max:255',
            'customer_phone' => 'required|string|max:25',
            'delivery_state' => 'required|string|max:100',
            'delivery_lga' => 'nullable|string|max:100',
            'delivery_city' => 'required|string|max:100',
            'delivery_address' => 'required|string|max:500',
            'delivery_landmark' => 'nullable|string|max:255',
            'delivery_instructions' => 'nullable|string|max:500',
            'payment_method' => 'required|in:paystack,bank_transfer',
        ]);

        // Verify variant stock availability upfront (without deducting until payment succeeds)
        foreach ($cart['items'] as $item) {
            $variant = ProductVariant::find($item['variant_id']);
            if (! $variant || (float) $variant->stock_quantity < (float) $item['quantity']) {
                return back()->withErrors([
                    'cart' => "Sorry, '{$item['name']}' currently has insufficient stock available.",
                ]);
            }
        }

        // Calculate delivery rate dynamically based on state
        $shippingZone = ShippingZone::findRateForState($validated['delivery_state']);
        $deliveryFee = $shippingZone ? (float) $shippingZone->base_rate : 5000.00;

        $subtotal = (float) $cart['subtotal'];
        $discountAmount = (float) ($cart['total_discount'] ?? 0.00);
        $couponCode = $cart['coupon']['code'] ?? null;
        $totalAmount = round(max(0, $subtotal - $discountAmount) + $deliveryFee, 2);

        $pendingCheckout = PendingCheckout::create([
            'uuid' => (string) Str::uuid(),
            'reference' => 'GC-PAY-' . strtoupper(Str::random(10)),
            'user_id' => $request->user()?->id,
            'payment_method' => $validated['payment_method'],
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'customer_phone' => $validated['customer_phone'],
            'delivery_state' => $validated['delivery_state'],
            'delivery_lga' => $validated['delivery_lga'] ?? null,
            'delivery_city' => $validated['delivery_city'],
            'delivery_address' => $validated['delivery_address'],
            'delivery_landmark' => $validated['delivery_landmark'] ?? null,
            'delivery_instructions' => $validated['delivery_instructions'] ?? null,
            'cart_snapshot' => $cart,
            'subtotal' => $subtotal,
            'coupon_code' => $couponCode,
            'discount_amount' => $discountAmount,
            'delivery_fee' => $deliveryFee,
            'total_amount' => $totalAmount,
            'status' => 'awaiting_payment',
            'expires_at' => now()->addHours(24),
        ]);

        // Route directly to payment BEFORE creating order/invoice or deducting stock
        if ($validated['payment_method'] === 'paystack') {
            return redirect()->route('paystack.initialize_checkout', ['pendingUuid' => $pendingCheckout->uuid]);
        }

        return redirect()->route('checkout.payment', ['uuid' => $pendingCheckout->uuid]);
    }

    /**
     * Display the pre-order payment & bank transfer proof screen before finalizing the order.
     */
    public function payment(string $uuid): Response|RedirectResponse
    {
        $pending = PendingCheckout::with([
            'bankTransferSubmissions' => fn ($q) => $q->latest(),
            'invoice',
        ])->where('uuid', $uuid)->firstOrFail();

        if ($pending->status === 'completed' && $pending->invoice) {
            return redirect()->route('invoices.show', $pending->invoice->uuid);
        }

        return Inertia::render('Storefront/CheckoutPayment', [
            'pendingCheckout' => $pending,
            'bankDetails' => $this->getBankDetails(),
        ]);
    }

    /**
     * Submit bank transfer proof before the order & invoice are finalized.
     */
    public function submitBankTransfer(Request $request, string $uuid): RedirectResponse
    {
        $pending = PendingCheckout::with('invoice')->where('uuid', $uuid)->firstOrFail();

        if ($pending->status === 'completed' && $pending->invoice) {
            return redirect()->route('invoices.show', $pending->invoice->uuid)
                ->with('success', 'Your payment has already been verified and your order finalized.');
        }

        $validated = $request->validate([
            'amount_submitted' => 'required|numeric|min:1',
            'transfer_date' => 'required|date',
            'sender_name' => 'required|string|max:255',
            'bank_name' => 'nullable|string|max:100',
            'session_reference' => 'required|string|max:100',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|mimetypes:image/jpeg,image/png,application/pdf|max:5120',
        ]);

        $proofPath = null;
        if ($request->hasFile('proof_file')) {
            $proofPath = $request->file('proof_file')->store('private/transfer_proofs', 'local');
        }

        BankTransferSubmission::create([
            'pending_checkout_id' => $pending->id,
            'invoice_id' => null,
            'order_id' => null,
            'amount_submitted' => (float) $validated['amount_submitted'],
            'transfer_date' => $validated['transfer_date'],
            'sender_name' => $validated['sender_name'],
            'bank_name' => $validated['bank_name'] ?? null,
            'session_reference' => $validated['session_reference'],
            'proof_file_path' => $proofPath,
            'verification_status' => 'submitted',
        ]);

        $pending->update(['status' => 'pending_verification']);

        // Clear cart once payment proof is submitted so duplicate checkouts aren't queued
        $this->cartService->clear();

        return redirect()->route('checkout.payment', $pending->uuid)
            ->with('success', 'Payment proof submitted! Your order & official receipt will be finalized as soon as our finance team confirms the transfer.');
    }
}
