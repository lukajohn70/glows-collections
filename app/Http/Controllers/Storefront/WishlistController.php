<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WishlistController extends Controller
{
    /**
     * Display the customer wishlist.
     */
    public function index(): Response
    {
        // Show featured or popular products as suggestions alongside saved wishlist
        $suggestedProducts = Product::with('category')
            ->where('status', 'active')
            ->where('is_featured', true)
            ->take(4)
            ->get();

        return Inertia::render('Storefront/Wishlist', [
            'suggestedProducts' => $suggestedProducts,
        ]);
    }
}
