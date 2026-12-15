<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

test('unauthorized users cannot access admin products management', function () {
    $response = $this->get(route('admin.products.index'));
    $response->assertRedirect(route('login'));

    $user = User::factory()->create(['email' => 'customer@example.com']);
    $response = $this->actingAs($user)->get(route('admin.products.index'));
    $response->assertForbidden();
});

test('admin can view products index with metrics', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $response = $this->actingAs($admin)->get(route('admin.products.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Admin/Products/Index'));
});

test('admin can view product creation page', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $response = $this->actingAs($admin)->get(route('admin.products.create'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Admin/Products/Create'));
});

test('admin can create a new product with multi-image uploads and variants', function () {
    Storage::fake('public');

    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $category = Category::firstOrCreate(['slug' => 'womens-wear'], [
        'name' => "Women's Fashion",
        'is_active' => true,
    ]);

    $primaryImage = UploadedFile::fake()->image('boubou_primary.jpg', 800, 1000);
    $gallery1 = UploadedFile::fake()->image('boubou_detail1.jpg', 800, 1000);
    $gallery2 = UploadedFile::fake()->image('boubou_detail2.jpg', 800, 1000);

    $sku = 'GC-TEST-BOU-' . Str::random(4);
    $varSku1 = $sku . '-M';
    $varSku2 = $sku . '-L';

    $response = $this->actingAs($admin)->post(route('admin.products.store'), [
        'name' => 'Ceremonial Gold Silk Boubou',
        'sku' => $sku,
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'boubou',
        'description' => 'A magnificent ceremonial boubou crafted from shimmering gold raw silk.',
        'base_price' => 75000.00,
        'sale_price' => 70000.00,
        'materials' => '100% Raw Silk',
        'fit' => 'Grand Regal Fit',
        'care_instructions' => 'Dry clean only',
        'is_featured' => true,
        'is_new_arrival' => true,
        'primary_image_file' => $primaryImage,
        'gallery_files' => [$gallery1, $gallery2],
        'variants' => [
            [
                'sku' => $varSku1,
                'size' => 'M',
                'color' => 'Gold',
                'color_hex' => '#C5A059',
                'stock_quantity' => 8.00,
            ],
            [
                'sku' => $varSku2,
                'size' => 'L',
                'color' => 'Gold',
                'color_hex' => '#C5A059',
                'stock_quantity' => 5.00,
            ],
        ],
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('admin.products.index'));

    // Assert Product created
    $product = Product::where('sku', strtoupper($sku))->first();
    expect($product)->not->toBeNull();
    expect($product->name)->toBe('Ceremonial Gold Silk Boubou');
    expect($product->slug)->toBe('ceremonial-gold-silk-boubou');
    expect((float) $product->base_price)->toBe(75000.00);
    expect($product->is_featured)->toBeTrue();
    expect(count($product->images))->toBe(2);

    // Assert Variants and stock movements created
    $variants = ProductVariant::where('product_id', $product->id)->get();
    expect($variants)->toHaveCount(2);

    $movements = StockMovement::whereIn('product_variant_id', $variants->pluck('id'))->get();
    expect($movements)->toHaveCount(2);
    expect((float) $movements->first()->quantity_change)->toBe(8.00);
});

test('admin can toggle product active status', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $product = Product::create([
        'name' => 'Fascinator Crown',
        'slug' => 'fascinator-crown-' . Str::random(4),
        'sku' => 'GC-TEST-FAS-' . Str::random(4),
        'division' => 'headwear',
        'product_type' => 'fascinator',
        'base_price' => 30000.00,
        'status' => 'active',
    ]);

    $response = $this->actingAs($admin)->patch(route('admin.products.toggle_status', $product->id));
    $response->assertSessionHas('success');

    $product->refresh();
    expect($product->status)->toBe('draft');

    // Toggle back
    $this->actingAs($admin)->patch(route('admin.products.toggle_status', $product->id));
    $product->refresh();
    expect($product->status)->toBe('active');
});

test('admin can view product edit page and update product with variant stock adjustment', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $category = Category::firstOrCreate(['slug' => 'womens-wear'], [
        'name' => "Women's Fashion",
        'is_active' => true,
    ]);

    $product = Product::create([
        'name' => 'Original Silk Boubou',
        'slug' => 'original-silk-boubou-' . Str::random(4),
        'sku' => 'GC-TEST-ORIG-' . Str::random(4),
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'boubou',
        'description' => 'Original description',
        'base_price' => 50000.00,
        'primary_image' => 'https://example.com/original.jpg',
        'images' => ['https://example.com/gallery1.jpg'],
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => $product->sku . '-M',
        'size' => 'M',
        'color' => 'Emerald Green',
        'color_hex' => '#0A5C36',
        'stock_quantity' => 10.00,
        'is_active' => true,
    ]);

    // 1. Visit edit page
    $response = $this->actingAs($admin)->get(route('admin.products.edit', $product->id));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Admin/Products/Edit')
        ->where('product.id', $product->id)
    );

    // 2. Submit update with stock adjustment from 10 to 15, and adding a new variant
    $newVarSku = $product->sku . '-L';
    $updateResponse = $this->actingAs($admin)->post(route('admin.products.update', $product->id), [
        'name' => 'Updated Royal Silk Boubou',
        'sku' => $product->sku,
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'boubou',
        'description' => 'Updated luxury description with refined embroidery.',
        'base_price' => 58000.00,
        'sale_price' => 55000.00,
        'status' => 'active',
        'primary_image_url' => 'https://example.com/updated-primary.jpg',
        'existing_gallery_urls' => ['https://example.com/gallery1.jpg'],
        'variants' => [
            [
                'id' => $variant->id,
                'sku' => $variant->sku,
                'size' => 'M',
                'color' => 'Emerald Green',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 15.00, // Adjusted +5
            ],
            [
                'sku' => $newVarSku,
                'size' => 'L',
                'color' => 'Emerald Green',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 7.00, // New variant
            ],
        ],
    ]);

    $updateResponse->assertSessionHasNoErrors();
    $updateResponse->assertRedirect(route('admin.products.index'));

    $product->refresh();
    expect($product->name)->toBe('Updated Royal Silk Boubou');
    expect((float) $product->base_price)->toBe(58000.00);
    expect($product->primary_image)->toBe('https://example.com/updated-primary.jpg');

    $variant->refresh();
    expect((float) $variant->stock_quantity)->toBe(15.00);

    // Verify stock adjustment movement was logged
    $adjMovement = StockMovement::where('product_variant_id', $variant->id)
        ->where('type', 'adjustment')
        ->first();
    expect($adjMovement)->not->toBeNull();
    expect((float) $adjMovement->quantity_change)->toBe(5.00);
    expect((float) $adjMovement->previous_quantity)->toBe(10.00);
    expect((float) $adjMovement->new_quantity)->toBe(15.00);

    // Verify new variant was created
    $newVariant = ProductVariant::where('sku', strtoupper($newVarSku))->first();
    expect($newVariant)->not->toBeNull();
    expect((float) $newVariant->stock_quantity)->toBe(7.00);

    $initMovement = StockMovement::where('product_variant_id', $newVariant->id)
        ->where('type', 'initial')
        ->first();
    expect($initMovement)->not->toBeNull();
    expect((float) $initMovement->quantity_change)->toBe(7.00);
});
