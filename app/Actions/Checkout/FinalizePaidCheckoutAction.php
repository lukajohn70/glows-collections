<?php

namespace App\Actions\Checkout;

use App\Actions\Invoices\GenerateInvoiceSequenceAction;
use App\Actions\Payments\RecordVerifiedPaymentAction;
use App\Mail\LowStockAlertMailable;
use App\Mail\OrderPlacedMailable;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\LoyaltyAccount;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PendingCheckout;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class FinalizePaidCheckoutAction
{
    public function __construct(
        protected GenerateInvoiceSequenceAction $invoiceSequenceAction,
        protected RecordVerifiedPaymentAction $recordPaymentAction
    ) {}

    /**
     * Atomically finalize an Order, Invoice, Inventory deduction, Coupon/Loyalty settlement,
     * Verified Payment, and Official Receipt ONLY AFTER payment is confirmed.
     */
    public function execute(
        PendingCheckout $pendingCheckout,
        float $amountPaid,
        string $paymentMethod,
        string $transactionReference,
        ?int $verifiedBy = null,
        ?string $notes = null
    ): array {
        $lowStockItems = [];
        $alreadyCompleted = false;

        $result = DB::transaction(function () use (
            $pendingCheckout,
            $amountPaid,
            $paymentMethod,
            $transactionReference,
            $verifiedBy,
            $notes,
            &$lowStockItems,
            &$alreadyCompleted
        ) {
            /** @var PendingCheckout $lockedPending */
            $lockedPending = PendingCheckout::where('id', $pendingCheckout->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedPending->status === 'completed' && $lockedPending->order_id && $lockedPending->invoice_id) {
                $alreadyCompleted = true;

                return [
                    'order' => Order::findOrFail($lockedPending->order_id),
                    'invoice' => Invoice::findOrFail($lockedPending->invoice_id),
                ];
            }

            $cart = $lockedPending->cart_snapshot;
            $items = $cart['items'] ?? [];
            $year = (int) date('Y');

            // 1. Verify and lock product variants stock at confirmation time
            foreach ($items as $item) {
                $variant = ProductVariant::where('id', $item['variant_id'])->lockForUpdate()->first();
                if (! $variant || (float) $variant->stock_quantity < (float) $item['quantity']) {
                    throw new \Exception("Sorry, '{$item['name']}' has insufficient stock remaining to finalize this order.");
                }
            }

            // 2. Generate unique Order Number
            $orderCount = Order::whereYear('created_at', $year)->count() + 1;
            $orderNumber = sprintf('GC-ORD-%04d-%06d', $year, $orderCount);

            // 3. Create Order (starts in processing/confirmed since payment is verified)
            $order = Order::create([
                'uuid' => (string) Str::uuid(),
                'order_number' => $orderNumber,
                'user_id' => $lockedPending->user_id,
                'customer_name' => $lockedPending->customer_name,
                'customer_email' => $lockedPending->customer_email,
                'customer_phone' => $lockedPending->customer_phone,
                'delivery_state' => $lockedPending->delivery_state,
                'delivery_lga' => $lockedPending->delivery_lga,
                'delivery_city' => $lockedPending->delivery_city,
                'delivery_address' => $lockedPending->delivery_address,
                'delivery_landmark' => $lockedPending->delivery_landmark,
                'delivery_instructions' => $lockedPending->delivery_instructions,
                'subtotal' => (float) $lockedPending->subtotal,
                'coupon_code' => $lockedPending->coupon_code,
                'delivery_fee' => (float) $lockedPending->delivery_fee,
                'discount_amount' => (float) $lockedPending->discount_amount,
                'tax_amount' => 0.00,
                'total_amount' => (float) $lockedPending->total_amount,
                'order_status' => 'processing',
                'order_channel' => 'online',
            ]);

            // 4. Create Order Items & Deduct Inventory with Audit Ledger
            foreach ($items as $item) {
                $variant = ProductVariant::findOrFail($item['variant_id']);

                $variantDetailsSnapshot = trim(($variant->size ?? '') . ' ' . ($variant->color ?? ''));
                if (! empty($item['custom_measurements_summary'])) {
                    $variantDetailsSnapshot = ($variantDetailsSnapshot ? $variantDetailsSnapshot . ' ' : '')
                        . '[Bespoke: ' . $item['custom_measurements_summary'] . ']';
                }

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'product_variant_id' => $variant->id,
                    'product_name_snapshot' => $item['name'],
                    'variant_details_snapshot' => $variantDetailsSnapshot,
                    'custom_measurements' => $item['custom_measurements'] ?? null,
                    'sku_snapshot' => $variant->sku,
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                ]);

                $prevQty = (float) $variant->stock_quantity;
                $newQty = $prevQty - (float) $item['quantity'];
                $variant->update(['stock_quantity' => $newQty]);

                if ($newQty <= (float) $variant->low_stock_threshold) {
                    $lowStockItems[] = [
                        'variant' => $variant,
                        'remaining' => $newQty,
                        'threshold' => (float) $variant->low_stock_threshold,
                    ];
                }

                StockMovement::create([
                    'product_variant_id' => $variant->id,
                    'type' => 'sale',
                    'quantity_change' => -(float) $item['quantity'],
                    'previous_quantity' => $prevQty,
                    'new_quantity' => $newQty,
                    'reference_type' => 'order',
                    'reference_id' => $order->order_number,
                    'notes' => "Sale via paid order {$order->order_number}",
                    'created_by' => $lockedPending->user_id,
                ]);
            }

            // 5. Generate Sequential Invoice & Item Snapshots
            $invoiceNumber = $this->invoiceSequenceAction->execute($year);

            $deliveryFull = "{$lockedPending->delivery_address}, {$lockedPending->delivery_city}, {$lockedPending->delivery_state}";

            $invoice = Invoice::create([
                'uuid' => (string) Str::uuid(),
                'invoice_number' => $invoiceNumber,
                'order_id' => $order->id,
                'user_id' => $lockedPending->user_id,
                'invoice_type' => 'standard',
                'customer_name' => $lockedPending->customer_name,
                'customer_email' => $lockedPending->customer_email,
                'customer_phone' => $lockedPending->customer_phone,
                'delivery_address' => $deliveryFull,
                'billing_address' => $deliveryFull,
                'currency' => 'NGN',
                'subtotal' => (float) $lockedPending->subtotal,
                'coupon_code' => $lockedPending->coupon_code,
                'delivery_fee' => (float) $lockedPending->delivery_fee,
                'discount_amount' => (float) $lockedPending->discount_amount,
                'tax_amount' => 0.00,
                'total_amount' => (float) $lockedPending->total_amount,
                'amount_paid' => 0.00,
                'balance_due' => (float) $lockedPending->total_amount,
                'status' => 'unpaid',
                'issue_date' => now(),
                'due_date' => now()->addDays(3),
                'terms' => 'Paid online / verified bank transfer. Official receipt issued.',
            ]);

            foreach ($items as $item) {
                $descSnapshot = $item['name'] . ' (' . trim(($item['size'] ?? '') . ' ' . ($item['color'] ?? '')) . ')';
                if (! empty($item['custom_measurements_summary'])) {
                    $descSnapshot .= ' [Bespoke: ' . $item['custom_measurements_summary'] . ']';
                }

                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'],
                    'description_snapshot' => $descSnapshot,
                    'sku_snapshot' => $item['sku'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'line_total' => $item['line_total'],
                ]);
            }

            // 6. Coupon & Loyalty Settlement
            if ($lockedPending->coupon_code) {
                $couponModel = Coupon::where('code', $lockedPending->coupon_code)->first();
                if ($couponModel) {
                    $couponModel->increment('usage_count');
                    CouponUsage::create([
                        'coupon_id' => $couponModel->id,
                        'order_id' => $order->id,
                        'user_id' => $lockedPending->user_id,
                        'customer_email' => $lockedPending->customer_email,
                        'discount_amount' => (float) ($cart['coupon_discount'] ?? 0.00),
                    ]);
                }
            }

            if ($lockedPending->user_id && $lockedPending->user) {
                $loyaltyAccount = LoyaltyAccount::getOrCreateForUser($lockedPending->user);
                if (! empty($cart['loyalty']['points'])) {
                    $loyaltyAccount->redeemPoints((int) $cart['loyalty']['points'], $order->order_number);
                }
                $loyaltyAccount->recordOrderSpend((float) $lockedPending->total_amount, $order->order_number);
            }

            // 7. Record Verified Payment, Balance Settlement, Order Advance & Official Receipt
            $payment = $this->recordPaymentAction->execute(
                invoice: $invoice,
                amount: $amountPaid,
                paymentMethod: $paymentMethod,
                transactionReference: $transactionReference,
                verifiedBy: $verifiedBy,
                notes: $notes ?? 'Payment verified prior to order finalization.'
            );

            // 8. Link PendingCheckout & any attached BankTransferSubmissions
            $lockedPending->update([
                'status' => 'completed',
                'order_id' => $order->id,
                'invoice_id' => $invoice->id,
                'completed_at' => now(),
            ]);

            $lockedPending->bankTransferSubmissions()->update([
                'order_id' => $order->id,
                'invoice_id' => $invoice->id,
            ]);

            return [
                'order' => $order->fresh(),
                'invoice' => $invoice->fresh(),
                'payment' => $payment,
            ];
        });

        if (! $alreadyCompleted) {
            try {
                Mail::to($result['order']->customer_email)->send(
                    new OrderPlacedMailable($result['order'], $result['invoice'])
                );
            } catch (\Throwable $e) {
                Log::warning("Order confirmation email could not be sent: {$e->getMessage()}");
            }

            if (! empty($lowStockItems)) {
                try {
                    $alertRecipient = config('mail.admin_address', 'inventory@glowscollections.com');
                    Mail::to($alertRecipient)->send(
                        new LowStockAlertMailable($lowStockItems, $result['order']->order_number)
                    );
                } catch (\Throwable $e) {
                    Log::warning("Low stock alert email could not be sent: {$e->getMessage()}");
                }
            }
        }

        return $result;
    }
}
