<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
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
    public function index(): Response
    {
        $cart = $this->cartService->getCart();

        return Inertia::render('Storefront/Cart', [
            'cart' => $cart,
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
}
