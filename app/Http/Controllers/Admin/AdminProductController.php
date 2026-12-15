<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminProductController extends Controller
{
    /**
     * Display all products in catalogue with stock and variant metrics.
     */
    public function index(Request $request): Response
    {
        $query = Product::with(['category', 'variants'])->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($division = $request->input('division')) {
            $query->where('division', $division);
        }

        if ($categoryId = $request->input('category_id')) {
            $query->where('category_id', $categoryId);
        }

        $products = $query->paginate(15)->withQueryString();
        $categories = Category::where('is_active', true)->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => (object) array_filter($request->only(['search', 'division', 'category_id'])),
        ]);
    }

    /**
     * Show form to create a new product.
     */
    public function create(): Response
    {
        $categories = Category::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']);
        $collections = Collection::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
            'collections' => $collections,
        ]);
    }

    /**
     * Store newly created product with multi-image upload and variant matrix.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:100|unique:products,sku',
            'division' => 'required|in:men,women,ready-to-wear,fabrics,headwear,accessories',
            'category_id' => 'required|exists:categories,id',
            'collection_id' => 'nullable|exists:collections,id',
            'product_type' => 'required|string|max:100',
            'description' => 'required|string',
            'base_price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'materials' => 'nullable|string|max:255',
            'fit' => 'nullable|string|max:255',
            'care_instructions' => 'nullable|string|max:255',
            'is_featured' => 'boolean',
            'is_new_arrival' => 'boolean',
            'primary_image_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'primary_image_url' => 'nullable|string|url|max:1000',
            'gallery_files' => 'nullable|array',
            'gallery_files.*' => 'image|mimes:jpg,jpeg,png,webp|max:5120',
            'gallery_urls' => 'nullable|array',
            'gallery_urls.*' => 'string|url|max:1000',
            'variants' => 'required|array|min:1',
            'variants.*.sku' => 'required|string|max:100|unique:product_variants,sku',
            'variants.*.size' => 'nullable|string|max:50',
            'variants.*.color' => 'nullable|string|max:50',
            'variants.*.color_hex' => 'nullable|string|max:20',
            'variants.*.stock_quantity' => 'required|numeric|min:0',
            'variants.*.length_meters' => 'nullable|numeric|min:0',
            'variants.*.price_override' => 'nullable|numeric|min:0',
        ]);

        $product = DB::transaction(function () use ($request, $validated) {
            // 1. Process Primary Image (File upload takes precedence over URL)
            $primaryImagePath = null;
            if ($request->hasFile('primary_image_file')) {
                $path = $request->file('primary_image_file')->store('products', 'public');
                $primaryImagePath = Storage::disk('public')->url($path);
            } elseif (!empty($validated['primary_image_url'])) {
                $primaryImagePath = $validated['primary_image_url'];
            } else {
                $primaryImagePath = 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80';
            }

            // 2. Process Gallery Images
            $galleryImages = [];
            if ($request->hasFile('gallery_files')) {
                foreach ($request->file('gallery_files') as $file) {
                    $path = $file->store('products', 'public');
                    $galleryImages[] = Storage::disk('public')->url($path);
                }
            }
            if (!empty($validated['gallery_urls'])) {
                foreach ($validated['gallery_urls'] as $url) {
                    if (!empty(trim($url))) {
                        $galleryImages[] = trim($url);
                    }
                }
            }

            // 3. Generate unique slug
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $counter = 1;
            while (Product::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            // 4. Create Product
            $product = Product::create([
                'name' => $validated['name'],
                'slug' => $slug,
                'sku' => strtoupper($validated['sku']),
                'division' => $validated['division'],
                'category_id' => $validated['category_id'],
                'collection_id' => $validated['collection_id'] ?? null,
                'product_type' => $validated['product_type'],
                'audience' => in_array($validated['division'], ['men']) ? 'men' : (in_array($validated['division'], ['women']) ? 'women' : 'unisex'),
                'description' => $validated['description'],
                'base_price' => $validated['base_price'],
                'sale_price' => $validated['sale_price'] ?? null,
                'primary_image' => $primaryImagePath,
                'images' => $galleryImages,
                'is_featured' => $validated['is_featured'] ?? false,
                'is_new_arrival' => $validated['is_new_arrival'] ?? false,
                'status' => 'active',
                'materials' => $validated['materials'] ?? null,
                'fit' => $validated['fit'] ?? null,
                'care_instructions' => $validated['care_instructions'] ?? null,
            ]);

            // 5. Create Variants & Initial Stock Movement
            foreach ($validated['variants'] as $vData) {
                $variant = ProductVariant::create([
                    'product_id' => $product->id,
                    'sku' => strtoupper($vData['sku']),
                    'size' => $vData['size'] ?? null,
                    'color' => $vData['color'] ?? null,
                    'color_hex' => $vData['color_hex'] ?? null,
                    'stock_quantity' => $vData['stock_quantity'],
                    'length_meters' => $vData['length_meters'] ?? null,
                    'price_override' => $vData['price_override'] ?? null,
                    'low_stock_threshold' => 2.00,
                    'is_active' => true,
                ]);

                if ((float) $vData['stock_quantity'] > 0) {
                    StockMovement::create([
                        'product_variant_id' => $variant->id,
                        'type' => 'initial',
                        'quantity_change' => (float) $vData['stock_quantity'],
                        'previous_quantity' => 0.00,
                        'new_quantity' => (float) $vData['stock_quantity'],
                        'reference_type' => 'creation',
                        'reference_id' => $product->sku,
                        'notes' => "Initial inventory created for SKU {$variant->sku}",
                        'created_by' => $request->user()?->id,
                    ]);
                }
            }

            return $product;
        });

        return redirect()->route('admin.products.index')
            ->with('success', "Product '{$product->name}' successfully published with " . count($validated['variants']) . " variant(s)!");
    }

    /**
     * Show edit form for product.
     */
    public function edit(int $id): Response
    {
        $product = Product::with(['category', 'variants'])->findOrFail($id);
        $categories = Category::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']);
        $collections = Collection::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Products/Edit', [
            'product' => $product,
            'categories' => $categories,
            'collections' => $collections,
        ]);
    }

    /**
     * Update product details and inventory.
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:100|unique:products,sku,' . $product->id,
            'division' => 'required|in:men,women,ready-to-wear,fabrics,headwear,accessories',
            'category_id' => 'required|exists:categories,id',
            'collection_id' => 'nullable|exists:collections,id',
            'product_type' => 'required|string|max:100',
            'description' => 'required|string',
            'base_price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'materials' => 'nullable|string|max:255',
            'fit' => 'nullable|string|max:255',
            'care_instructions' => 'nullable|string|max:255',
            'is_featured' => 'boolean',
            'is_new_arrival' => 'boolean',
            'status' => 'required|in:active,draft,archived',
            'primary_image_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'primary_image_url' => 'nullable|url:http,https|max:1000',
            'gallery_files' => 'nullable|array',
            'gallery_files.*' => 'image|mimes:jpg,jpeg,png,webp|max:5120',
            'existing_gallery_urls' => 'nullable|array',
            'existing_gallery_urls.*' => 'url:http,https|max:1000',
            'variants' => 'nullable|array',
            'variants.*.id' => 'nullable|integer',
            'variants.*.sku' => 'required|string|max:100',
            'variants.*.size' => 'nullable|string|max:50',
            'variants.*.color' => 'nullable|string|max:50',
            'variants.*.color_hex' => 'nullable|string|max:20',
            'variants.*.stock_quantity' => 'required|numeric|min:0',
            'variants.*.length_meters' => 'nullable|numeric|min:0',
            'variants.*.price_override' => 'nullable|numeric|min:0',
        ]);

        DB::transaction(function () use ($request, $product, $validated) {
            $primaryImagePath = $product->primary_image;
            if ($request->hasFile('primary_image_file')) {
                $path = $request->file('primary_image_file')->store('products', 'public');
                $primaryImagePath = Storage::disk('public')->url($path);
            } elseif (!empty($validated['primary_image_url'])) {
                $primaryImagePath = $validated['primary_image_url'];
            }

            $galleryImages = [];
            if ($request->has('existing_gallery_urls')) {
                $galleryImages = array_values(array_filter($request->input('existing_gallery_urls', [])));
            } else {
                $galleryImages = is_array($product->images) ? $product->images : [];
            }
            if ($request->hasFile('gallery_files')) {
                foreach ($request->file('gallery_files') as $file) {
                    $path = $file->store('products', 'public');
                    $galleryImages[] = Storage::disk('public')->url($path);
                }
            }

            $product->update([
                'name' => $validated['name'],
                'sku' => strtoupper($validated['sku']),
                'division' => $validated['division'],
                'category_id' => $validated['category_id'],
                'collection_id' => $validated['collection_id'] ?? null,
                'product_type' => $validated['product_type'],
                'description' => $validated['description'],
                'base_price' => $validated['base_price'],
                'sale_price' => $validated['sale_price'] ?? null,
                'primary_image' => $primaryImagePath,
                'images' => $galleryImages,
                'is_featured' => $validated['is_featured'] ?? false,
                'is_new_arrival' => $validated['is_new_arrival'] ?? false,
                'status' => $validated['status'],
                'materials' => $validated['materials'] ?? null,
                'fit' => $validated['fit'] ?? null,
                'care_instructions' => $validated['care_instructions'] ?? null,
            ]);

            // Update or add variants and log stock movements
            if (!empty($validated['variants'])) {
                foreach ($validated['variants'] as $vData) {
                    if (!empty($vData['id'])) {
                        $variant = ProductVariant::where('id', $vData['id'])
                            ->where('product_id', $product->id)
                            ->first();

                        if ($variant) {
                            $oldStock = (float) $variant->stock_quantity;
                            $newStock = (float) $vData['stock_quantity'];
                            $diff = $newStock - $oldStock;

                            $variant->update([
                                'sku' => strtoupper($vData['sku']),
                                'size' => $vData['size'] ?? null,
                                'color' => $vData['color'] ?? null,
                                'color_hex' => $vData['color_hex'] ?? null,
                                'stock_quantity' => $newStock,
                                'length_meters' => $vData['length_meters'] ?? null,
                                'price_override' => $vData['price_override'] ?? null,
                            ]);

                            if (abs($diff) > 0.001) {
                                StockMovement::create([
                                    'product_variant_id' => $variant->id,
                                    'type' => 'adjustment',
                                    'quantity_change' => $diff,
                                    'previous_quantity' => $oldStock,
                                    'new_quantity' => $newStock,
                                    'reference_type' => 'manual_adjustment',
                                    'reference_id' => "PROD-{$product->id}",
                                    'notes' => 'Inventory adjusted via admin product edit',
                                    'created_by' => $request->user()?->id,
                                ]);
                            }
                        }
                    } else {
                        $variant = ProductVariant::create([
                            'product_id' => $product->id,
                            'sku' => strtoupper($vData['sku']),
                            'size' => $vData['size'] ?? null,
                            'color' => $vData['color'] ?? null,
                            'color_hex' => $vData['color_hex'] ?? null,
                            'stock_quantity' => $vData['stock_quantity'],
                            'length_meters' => $vData['length_meters'] ?? null,
                            'price_override' => $vData['price_override'] ?? null,
                            'low_stock_threshold' => 2.00,
                            'is_active' => true,
                        ]);

                        if ((float) $vData['stock_quantity'] > 0) {
                            StockMovement::create([
                                'product_variant_id' => $variant->id,
                                'type' => 'initial',
                                'quantity_change' => (float) $vData['stock_quantity'],
                                'previous_quantity' => 0.00,
                                'new_quantity' => (float) $vData['stock_quantity'],
                                'reference_type' => 'creation',
                                'reference_id' => $product->sku,
                                'notes' => "Added variant SKU {$variant->sku}",
                                'created_by' => $request->user()?->id,
                            ]);
                        }
                    }
                }
            }
        });

        return redirect()->route('admin.products.index')
            ->with('success', "Product '{$product->name}' updated successfully.");
    }

    /**
     * Deactivate product.
     */
    public function toggleStatus(int $id): RedirectResponse
    {
        $product = Product::findOrFail($id);
        $newStatus = $product->status === 'active' ? 'draft' : 'active';
        $product->update(['status' => $newStatus]);

        return back()->with('success', "Product '{$product->name}' is now " . strtoupper($newStatus));
    }
}
