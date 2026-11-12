<?php

namespace App\Services;

use App\Models\ProductVariant;
use Illuminate\Support\Facades\Session;

class CartService
{
    protected const SESSION_KEY = 'glows_shopping_cart';

    /**
     * Get the current cart contents with computed subtotal and count.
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

            $items[] = [
                'key' => $key,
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
            ];
        }

        return [
            'items' => $items,
            'subtotal' => round($subtotal, 2),
            'items_count' => $totalItemsCount,
        ];
    }

    /**
     * Add a variant to the cart.
     */
    public function addItem(int $variantId, float $quantity): array
    {
        $variant = ProductVariant::with('product')->findOrFail($variantId);

        // Check stock availability
        $availableStock = (float) $variant->stock_quantity;
        if ($availableStock <= 0) {
            throw new \Exception("The selected item '{$variant->product->name}' is currently out of stock.");
        }

        $cart = Session::get(self::SESSION_KEY, []);
        $key = (string) $variantId;

        $currentQty = isset($cart[$key]) ? (float) $cart[$key]['quantity'] : 0.00;
        $newQty = $currentQty + $quantity;

        if ($newQty > $availableStock) {
            $newQty = $availableStock;
        }

        $cart[$key] = [
            'variant_id' => $variantId,
            'quantity' => $newQty,
        ];

        Session::put(self::SESSION_KEY, $cart);

        return $this->getCart();
    }

    /**
     * Update an item's quantity in the cart.
     */
    public function updateQuantity(int $variantId, float $quantity): array
    {
        $cart = Session::get(self::SESSION_KEY, []);
        $key = (string) $variantId;

        if ($quantity <= 0) {
            unset($cart[$key]);
        } else {
            $variant = ProductVariant::findOrFail($variantId);
            $maxStock = (float) $variant->stock_quantity;
            $cart[$key] = [
                'variant_id' => $variantId,
                'quantity' => min($quantity, $maxStock),
            ];
        }

        Session::put(self::SESSION_KEY, $cart);

        return $this->getCart();
    }

    /**
     * Remove an item from the cart.
     */
    public function removeItem(int $variantId): array
    {
        $cart = Session::get(self::SESSION_KEY, []);
        $key = (string) $variantId;

        if (isset($cart[$key])) {
            unset($cart[$key]);
            Session::put(self::SESSION_KEY, $cart);
        }

        return $this->getCart();
    }

    /**
     * Clear the entire cart.
     */
    public function clear(): void
    {
        Session::forget(self::SESSION_KEY);
    }
}
