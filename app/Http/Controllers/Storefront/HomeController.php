<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display luxury editorial homepage with real collections, featured pieces, and categories.
     */
    public function index(): Response
    {
        $featuredProducts = Product::with(['category', 'variants'])
            ->where('status', 'active')
            ->where('is_featured', true)
            ->latest()
            ->take(8)
            ->get();

        // Fallback to latest active products if none flagged as featured yet
        if ($featuredProducts->isEmpty()) {
            $featuredProducts = Product::with(['category', 'variants'])
                ->where('status', 'active')
                ->latest()
                ->take(8)
                ->get();
        }

        $newArrivals = Product::with(['category', 'variants'])
            ->where('status', 'active')
            ->where('is_new_arrival', true)
            ->latest()
            ->take(4)
            ->get();

        $collections = Collection::where('is_active', true)
            ->withCount('products')
            ->latest()
            ->take(4)
            ->get();

        $categories = Category::where('is_active', true)
            ->withCount('products')
            ->orderBy('name')
            ->take(6)
            ->get();

        return Inertia::render('Welcome', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
            'featuredProducts' => $featuredProducts,
            'newArrivals' => $newArrivals,
            'collections' => $collections,
            'categories' => $categories,
        ]);
    }
}
