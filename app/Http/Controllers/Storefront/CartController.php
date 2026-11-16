<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyAccount;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {}

    /**
     * Display the shopping cart.
     */
    public function index(Request $request): Response
    {
        $cart = $this->cartService->getCart();

        $loyaltyAccount = $request->user()
            ? LoyaltyAccount::getOrCreateForUser($request->user())
            : null;

        return Inertia::render('Storefront/Cart', [
            'cart' => $cart,
            'loyaltyAccount' => $loyaltyAccount ? [
                'tier' => $loyaltyAccount->tier,
                'tier_label' => $loyaltyAccount->tier_label,
                'points_balance' => $loyaltyAccount->points_balance,
                'monetary_value' => $loyaltyAccount->monetary_value,
                'multiplier' => $loyaltyAccount->multiplier,
            ] : null,
        ]);
    }

    /**
     * Add an item to the shopping cart.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|numeric|min:0.1',
            'custom_measurements' => 'nullable|array',
        ]);

        try {
            $this->cartService->addItem(
                (int) $validated['variant_id'],
                (float) $validated['quantity'],
                $validated['custom_measurements'] ?? null
            );
            return back()->with('success', 'Item successfully added to your shopping bag.');
        } catch (\Exception $e) {
            return back()->withErrors(['cart' => $e->getMessage()]);
        }
    }

    /**
     * Update the quantity of a cart item.
     */
    public function update(Request $request, string $key): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|numeric|min:0',
        ]);

        $this->cartService->updateQuantity($key, (float) $validated['quantity']);

        return back()->with('success', 'Bag updated.');
    }

    /**
     * Remove an item from the cart.
     */
    public function destroy(string $key): RedirectResponse
    {
        $this->cartService->removeItem($key);

        return back()->with('success', 'Item removed from bag.');
    }

    /**
     * Apply a promotional coupon to the cart.
     */
    public function applyCoupon(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50',
        ]);

        try {
            $this->cartService->applyCoupon(
                $validated['code'],
                $request->user()?->email
            );
            return back()->with('success', "Coupon '{$validated['code']}' applied to your shopping bag.");
        } catch (\Exception $e) {
            return back()->withErrors(['coupon' => $e->getMessage()]);
        }
    }

    /**
     * Remove the active coupon.
     */
    public function removeCoupon(): RedirectResponse
    {
        $this->cartService->removeCoupon();
        return back()->with('success', 'Coupon removed.');
    }

    /**
     * Apply customer loyalty points for an immediate cart discount.
     */
    public function applyLoyalty(Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            return back()->withErrors(['loyalty' => 'Please sign in to redeem your loyalty points.']);
        }

        $validated = $request->validate([
            'points' => 'required|integer|min:10',
        ]);

        try {
            $this->cartService->applyLoyaltyPoints((int) $validated['points'], $user);
            return back()->with('success', 'Loyalty reward discount applied.');
        } catch (\Exception $e) {
            return back()->withErrors(['loyalty' => $e->getMessage()]);
        }
    }

    /**
     * Remove applied loyalty points.
     */
    public function removeLoyalty(): RedirectResponse
    {
        $this->cartService->removeLoyaltyPoints();
        return back()->with('success', 'Loyalty points removed.');
    }
}
