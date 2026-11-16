<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogueController extends Controller
{
    /**
     * Display the products catalogue with filters.
     */
    public function index(Request $request): Response
    {
        $query = Product::with(['category', 'variants'])
            ->where('status', 'active');

        // Filter by division (men, women, ready-to-wear, fabrics, headwear, accessories)
        if ($division = $request->input('division')) {
            $query->where('division', $division);
        }

        // Filter by category slug
        if ($categorySlug = $request->input('category')) {
            $query->whereHas('category', function ($q) use ($categorySlug) {
                $q->where('slug', $categorySlug);
            });
        }

        // Filter by collection slug
        if ($collectionSlug = $request->input('collection')) {
            $query->whereHas('collection', function ($q) use ($collectionSlug) {
                $q->where('slug', $collectionSlug);
            });
        }

        // Search query
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('materials', 'like', "%{$search}%");
            });
        }

        // Price range
        if ($minPrice = $request->input('min_price')) {
            $query->where('base_price', '>=', (float) $minPrice);
        }
        if ($maxPrice = $request->input('max_price')) {
            $query->where('base_price', '<=', (float) $maxPrice);
        }

        // Sorting
        $sort = $request->input('sort', 'newest');
        match ($sort) {
            'price_asc' => $query->orderBy('base_price', 'asc'),
            'price_desc' => $query->orderBy('base_price', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            default => $query->latest(),
        };

        $products = $query->paginate(12)->withQueryString();
        $categories = Category::where('is_active', true)->get(['id', 'name', 'slug']);
        $collections = Collection::where('is_active', true)->get(['id', 'name', 'slug']);

        return Inertia::render('Storefront/Shop', [
            'products' => $products,
            'categories' => $categories,
            'collections' => $collections,
            'filters' => (object) array_filter(
                $request->only(['division', 'category', 'collection', 'search', 'min_price', 'max_price', 'sort']),
                fn ($v) => $v !== null && $v !== ''
            ),
        ]);
    }

    /**
     * Display the specified product detail page.
     */
    public function show(Request $request, string $slug): Response
    {
        $product = Product::with(['category', 'collection', 'activeVariants'])
            ->where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        $relatedProducts = Product::with('category')
            ->where('status', 'active')
            ->where('id', '!=', $product->id)
            ->where(function ($q) use ($product) {
                $q->where('division', $product->division)
                  ->orWhere('category_id', $product->category_id);
            })
            ->take(4)
            ->get();

        $savedMeasurements = $request->user()
            ? $request->user()->measurements()->orderByDesc('is_default')->latest()->get()
            : [];

        return Inertia::render('Storefront/ProductDetail', [
            'product' => $product,
            'relatedProducts' => $relatedProducts,
            'savedMeasurements' => $savedMeasurements,
        ]);
    }
}
