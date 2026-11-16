<?php

namespace App\Http\Controllers\Storefront;

use App\Actions\Invoices\GenerateInvoiceSequenceAction;
use App\Http\Controllers\Controller;
use App\Mail\OrderPlacedMailable;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use App\Models\StockMovement;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        protected CartService $cartService,
        protected GenerateInvoiceSequenceAction $invoiceSequenceAction
    ) {}

    /**
     * Display the checkout page.
     */
    public function index(): Response|RedirectResponse
    {
        $cart = $this->cartService->getCart();

        if (empty($cart['items'])) {
            return redirect()->route('cart.index')->with('error', 'Your shopping bag is empty.');
        }

        $zones = ShippingZone::where('is_active', true)->get();

        // Bank details configurable for bank transfer checkout
        $bankDetails = [
            'bank_name' => 'Zenith Bank PLC',
            'account_name' => 'Glows Collections Limited',
            'account_number' => '1223456789',
            'sort_code' => '057150013',
            'instructions' => 'Please include your Invoice Number as the transfer narration for swift verification.',
        ];

        return Inertia::render('Storefront/Checkout', [
            'cart' => $cart,
            'zones' => $zones,
            'bankDetails' => $bankDetails,
        ]);
    }

    /**
     * Process order submission and generate invoice atomically.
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

        // Calculate delivery rate dynamically based on state
        $shippingZone = ShippingZone::findRateForState($validated['delivery_state']);
        $deliveryFee = $shippingZone ? (float) $shippingZone->base_rate : 5000.00;

        $subtotal = (float) $cart['subtotal'];
        $totalAmount = $subtotal + $deliveryFee;

        // Process atomically with row-locking on inventory variants
        $result = DB::transaction(function () use ($validated, $cart, $subtotal, $deliveryFee, $totalAmount, $request) {
            $year = (int) date('Y');

            // 1. Verify and lock variants stock
            foreach ($cart['items'] as $item) {
                $variant = ProductVariant::where('id', $item['variant_id'])->lockForUpdate()->first();
                if (! $variant || (float) $variant->stock_quantity < (float) $item['quantity']) {
                    throw new \Exception("Sorry, '{$item['name']}' has insufficient stock available.");
                }
            }

            // 2. Generate unique Order Number
            $orderCount = Order::whereYear('created_at', $year)->count() + 1;
            $orderNumber = sprintf('GC-ORD-%04d-%06d', $year, $orderCount);

            // 3. Create Order
            $order = Order::create([
                'uuid' => (string) Str::uuid(),
                'order_number' => $orderNumber,
                'user_id' => $request->user()?->id,
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'],
                'delivery_state' => $validated['delivery_state'],
                'delivery_lga' => $validated['delivery_lga'] ?? null,
                'delivery_city' => $validated['delivery_city'],
                'delivery_address' => $validated['delivery_address'],
                'delivery_landmark' => $validated['delivery_landmark'] ?? null,
                'delivery_instructions' => $validated['delivery_instructions'] ?? null,
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'discount_amount' => 0.00,
                'tax_amount' => 0.00,
                'total_amount' => $totalAmount,
                'order_status' => $validated['payment_method'] === 'bank_transfer' ? 'payment_review' : 'pending_payment',
                'order_channel' => 'online',
            ]);

            // 4. Create Order Items & Deduct Inventory with Stock Movement
            foreach ($cart['items'] as $item) {
                $variant = ProductVariant::find($item['variant_id']);

                $variantDetailsSnapshot = trim(($variant->size ?? '') . ' ' . ($variant->color ?? ''));
                if (!empty($item['custom_measurements_summary'])) {
                    $variantDetailsSnapshot = ($variantDetailsSnapshot ? $variantDetailsSnapshot . ' ' : '') . '[Bespoke: ' . $item['custom_measurements_summary'] . ']';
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

                // Inventory deduction
                $prevQty = (float) $variant->stock_quantity;
                $newQty = $prevQty - (float) $item['quantity'];
                $variant->update(['stock_quantity' => $newQty]);

                // Record audit stock movement
                StockMovement::create([
                    'product_variant_id' => $variant->id,
                    'type' => 'sale',
                    'quantity_change' => -(float) $item['quantity'],
                    'previous_quantity' => $prevQty,
                    'new_quantity' => $newQty,
                    'reference_type' => 'order',
                    'reference_id' => $order->order_number,
                    'notes' => "Sale via order {$order->order_number}",
                    'created_by' => $request->user()?->id,
                ]);
            }

            // 5. Generate Sequential Non-Duplicate Invoice Number (GC-INV-YYYY-XXXXXX)
            $invoiceNumber = $this->invoiceSequenceAction->execute($year);

            // 6. Create Invoice
            $invoice = Invoice::create([
                'uuid' => (string) Str::uuid(),
                'invoice_number' => $invoiceNumber,
                'order_id' => $order->id,
                'user_id' => $request->user()?->id,
                'invoice_type' => 'standard',
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'],
                'delivery_address' => "{$validated['delivery_address']}, {$validated['delivery_city']}, {$validated['delivery_state']}",
                'billing_address' => "{$validated['delivery_address']}, {$validated['delivery_city']}, {$validated['delivery_state']}",
                'currency' => 'NGN',
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'discount_amount' => 0.00,
                'tax_amount' => 0.00,
                'total_amount' => $totalAmount,
                'amount_paid' => 0.00,
                'balance_due' => $totalAmount,
                'status' => 'unpaid',
                'issue_date' => now(),
                'due_date' => now()->addDays(3),
                'terms' => 'Payment due within 3 days. Bank transfers must be submitted with valid reference.',
            ]);

            // 7. Snapshot Invoice Items
            foreach ($cart['items'] as $item) {
                $descSnapshot = $item['name'] . ' (' . trim(($item['size'] ?? '') . ' ' . ($item['color'] ?? '')) . ')';
                if (!empty($item['custom_measurements_summary'])) {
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

            return ['order' => $order, 'invoice' => $invoice];
        });

        // Clear cart after successful transaction
        $this->cartService->clear();

        // 8. Dispatch Order Confirmation & A4 PDF Invoice Email
        try {
            Mail::to($validated['customer_email'])->send(
                new OrderPlacedMailable($result['order'], $result['invoice'])
            );
        } catch (\Throwable $e) {
            Log::warning("Order confirmation email could not be sent: {$e->getMessage()}");
        }

        // Redirect according to payment choice
        if ($validated['payment_method'] === 'bank_transfer') {
            return redirect()->route('invoices.show', $result['invoice']->uuid)
                ->with('success', 'Order created successfully! Please review the bank details below to complete your transfer.');
        }

        // For Paystack, redirect to payment initialization route
        return redirect()->route('paystack.initialize', ['invoiceUuid' => $result['invoice']->uuid]);
    }
}
