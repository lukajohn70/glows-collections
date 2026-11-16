<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\LoyaltyAccount;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\Session;

class CartService
{
    protected const SESSION_KEY = 'glows_shopping_cart';
    protected const SESSION_COUPON_KEY = 'glows_cart_coupon';
    protected const SESSION_LOYALTY_KEY = 'glows_cart_loyalty';

    /**
     * Get the current cart contents with computed subtotal, discounts, and count.
     */
    public function getCart(): array
    {
        $rawCart = Session::get(self::SESSION_KEY, []);
        $items = [];
        $subtotal = 0.00;
        $totalItemsCount = 0;

        foreach ($rawCart as $key => $cartItem) {
            $variant = ProductVariant::with('product')->find($cartItem['variant_id']);
            if (! $variant || ! $variant->is_active || ! $variant->product || $variant->product->status !== 'active') {
                continue;
            }

            $unitPrice = (float) $variant->effective_price;
            $quantity = (float) $cartItem['quantity'];
            $lineTotal = round($unitPrice * $quantity, 2);
            $subtotal += $lineTotal;
            $totalItemsCount += ($variant->product->division === 'fabrics' ? 1 : (int) $quantity);

            $customMeasurements = $cartItem['custom_measurements'] ?? null;
            $isBespoke = !empty($customMeasurements) && is_array($customMeasurements);
            $summary = '';

            if ($isBespoke) {
                $u = ($customMeasurements['unit'] ?? 'inches') === 'cm' ? 'cm' : 'in';
                $parts = [];
                if (!empty($customMeasurements['profile_name'])) $parts[] = $customMeasurements['profile_name'];
                if (!empty($customMeasurements['bust_chest'])) $parts[] = "Bust/Chest: " . (float)$customMeasurements['bust_chest'] . $u;
                if (!empty($customMeasurements['waist'])) $parts[] = "Waist: " . (float)$customMeasurements['waist'] . $u;
                if (!empty($customMeasurements['hips'])) $parts[] = "Hips: " . (float)$customMeasurements['hips'] . $u;
                if (!empty($customMeasurements['shoulder_width'])) $parts[] = "Shoulder: " . (float)$customMeasurements['shoulder_width'] . $u;
                if (!empty($customMeasurements['sleeve_length'])) $parts[] = "Sleeve: " . (float)$customMeasurements['sleeve_length'] . $u;
                if (!empty($customMeasurements['shirt_kaftan_length'])) $parts[] = "Length: " . (float)$customMeasurements['shirt_kaftan_length'] . $u;
                if (!empty($customMeasurements['trouser_length'])) $parts[] = "Trouser: " . (float)$customMeasurements['trouser_length'] . $u;
                if (!empty($customMeasurements['agbada_span'])) $parts[] = "Agbada Span: " . (float)$customMeasurements['agbada_span'] . $u;
                if (!empty($customMeasurements['head_circumference'])) $parts[] = "Head Circ: " . (float)$customMeasurements['head_circumference'] . $u;
                if (!empty($customMeasurements['additional_notes'])) $parts[] = "Note: " . $customMeasurements['additional_notes'];
                $summary = implode(' | ', $parts);
            }

            $items[] = [
                'key' => (string) $key,
                'variant_id' => $variant->id,
                'product_id' => $variant->product->id,
                'name' => $variant->product->name,
                'slug' => $variant->product->slug,
                'division' => $variant->product->division,
                'sku' => $variant->sku,
                'size' => $variant->size,
                'color' => $variant->color,
                'image' => $variant->product->primary_image,
                'unit_price' => $unitPrice,
                'quantity' => $quantity,
                'max_stock' => (float) $variant->stock_quantity,
                'is_fabric' => $variant->product->division === 'fabrics',
                'line_total' => $lineTotal,
                'is_bespoke' => $isBespoke,
                'custom_measurements' => $customMeasurements,
                'custom_measurements_summary' => $summary,
            ];
        }

        // Process Coupon Discount
        $couponData = Session::get(self::SESSION_COUPON_KEY);
        $coupon = null;
        $couponDiscount = 0.00;

        if ($couponData && !empty($couponData['code'])) {
            $couponModel = Coupon::where('code', $couponData['code'])->first();
            if ($couponModel) {
                $validation = $couponModel->validateFor($subtotal);
                if ($validation['valid']) {
                    $couponDiscount = (float) $validation['discount'];
                    $coupon = [
                        'code' => $couponModel->code,
                        'discount_amount' => $couponDiscount,
                        'discount_type' => $couponModel->discount_type,
                        'discount_value' => (float) $couponModel->discount_value,
                        'description' => $couponModel->description,
                    ];
                } else {
                    Session::forget(self::SESSION_COUPON_KEY);
                }
            } else {
                Session::forget(self::SESSION_COUPON_KEY);
            }
        }

        // Process Loyalty Discount
        $loyaltyData = Session::get(self::SESSION_LOYALTY_KEY);
        $loyaltyDiscount = 0.00;
        $loyalty = null;

        if ($loyaltyData && !empty($loyaltyData['points'])) {
            $points = (int) $loyaltyData['points'];
            $calculatedLoyaltyDiscount = ($points / 100) * 1000.00;
            // Cap at remaining subtotal
            $maxAllowed = max(0, $subtotal - $couponDiscount);
            $loyaltyDiscount = min($calculatedLoyaltyDiscount, $maxAllowed);

            $loyalty = [
                'points' => $points,
                'discount_amount' => $loyaltyDiscount,
            ];
        }

        $totalDiscount = round($couponDiscount + $loyaltyDiscount, 2);
        $finalSubtotal = round(max(0, $subtotal - $totalDiscount), 2);

        return [
            'items' => $items,
            'subtotal' => round($subtotal, 2),
            'coupon' => $coupon,
            'coupon_discount' => $couponDiscount,
            'loyalty' => $loyalty,
            'loyalty_discount' => $loyaltyDiscount,
            'total_discount' => $totalDiscount,
            'final_subtotal' => $finalSubtotal,
            'items_count' => $totalItemsCount,
        ];
    }

    /**
     * Add a variant to the cart, optionally with custom bespoke measurements.
     */
    public function addItem(int $variantId, float $quantity, ?array $customMeasurements = null): array
    {
        $variant = ProductVariant::with('product')->findOrFail($variantId);

        // Check stock availability
        $availableStock = (float) $variant->stock_quantity;
        if ($availableStock <= 0) {
            throw new \Exception("The selected item '{$variant->product->name}' is currently out of stock.");
        }

        $cart = Session::get(self::SESSION_KEY, []);

        $cleanMeasurements = null;
        if ($customMeasurements && is_array($customMeasurements)) {
            $cleanMeasurements = array_filter($customMeasurements, fn($v) => !is_null($v) && $v !== '');
        }

        $isBespoke = !empty($cleanMeasurements);
        $key = $isBespoke
            ? "{$variantId}-bespoke-" . substr(md5(json_encode($cleanMeasurements)), 0, 8)
            : (string) $variantId;

        $currentQty = isset($cart[$key]) ? (float) $cart[$key]['quantity'] : 0.00;
        $newQty = $currentQty + $quantity;

        if ($newQty > $availableStock) {
            $newQty = $availableStock;
        }

        $cart[$key] = [
            'variant_id' => $variantId,
            'quantity' => $newQty,
            'custom_measurements' => $cleanMeasurements ?: null,
        ];

        Session::put(self::SESSION_KEY, $cart);

        return $this->getCart();
    }

    /**
     * Update an item's quantity in the cart by key.
     */
    public function updateQuantity(string|int $key, float $quantity): array
    {
        $cart = Session::get(self::SESSION_KEY, []);
        $key = (string) $key;

        if ($quantity <= 0) {
            unset($cart[$key]);
        } elseif (isset($cart[$key])) {
            $variantId = $cart[$key]['variant_id'];
            $variant = ProductVariant::findOrFail($variantId);
            $maxStock = (float) $variant->stock_quantity;
            $cart[$key]['quantity'] = min($quantity, $maxStock);
        }

        Session::put(self::SESSION_KEY, $cart);

        return $this->getCart();
    }

    /**
     * Remove an item from the cart by key.
     */
    public function removeItem(string|int $key): array
    {
        $cart = Session::get(self::SESSION_KEY, []);
        $key = (string) $key;

        if (isset($cart[$key])) {
            unset($cart[$key]);
            Session::put(self::SESSION_KEY, $cart);
        }

        return $this->getCart();
    }

    /**
     * Apply a coupon code to the shopping cart.
     */
    public function applyCoupon(string $code, ?string $customerEmail = null): array
    {
        $coupon = Coupon::where('code', strtoupper(trim($code)))->first();

        if (! $coupon) {
            throw new \Exception("Coupon code '{$code}' was not found.");
        }

        $cart = $this->getCart();
        $subtotal = (float) $cart['subtotal'];

        $validation = $coupon->validateFor($subtotal, $customerEmail);

        if (! $validation['valid']) {
            throw new \Exception($validation['message']);
        }

        Session::put(self::SESSION_COUPON_KEY, [
            'code' => $coupon->code,
        ]);

        return $this->getCart();
    }

    /**
     * Remove the currently applied coupon code.
     */
    public function removeCoupon(): array
    {
        Session::forget(self::SESSION_COUPON_KEY);
        return $this->getCart();
    }

    /**
     * Apply customer loyalty points for discount.
     */
    public function applyLoyaltyPoints(int $points, User $user): array
    {
        $loyaltyAccount = LoyaltyAccount::getOrCreateForUser($user);

        if ($points <= 0) {
            Session::forget(self::SESSION_LOYALTY_KEY);
            return $this->getCart();
        }

        if ($points > $loyaltyAccount->points_balance) {
            throw new \Exception("You only have {$loyaltyAccount->points_balance} points available.");
        }

        Session::put(self::SESSION_LOYALTY_KEY, [
            'points' => $points,
        ]);

        return $this->getCart();
    }

    /**
     * Remove applied loyalty points.
     */
    public function removeLoyaltyPoints(): array
    {
        Session::forget(self::SESSION_LOYALTY_KEY);
        return $this->getCart();
    }

    /**
     * Clear the entire cart, coupon, and loyalty discounts.
     */
    public function clear(): void
    {
        Session::forget(self::SESSION_KEY);
        Session::forget(self::SESSION_COUPON_KEY);
        Session::forget(self::SESSION_LOYALTY_KEY);
    }
}
