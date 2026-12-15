<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Str;

test('unauthorized users cannot access inventory ledger', function () {
    $response = $this->get(route('admin.inventory.index'));
    $response->assertRedirect(route('login'));

    $customer = User::factory()->create(['email' => 'customer@example.com']);
    $response = $this->actingAs($customer)->get(route('admin.inventory.index'));
    $response->assertForbidden();
});

test('admin can view inventory ledger and executive metrics', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $category = Category::firstOrCreate(['slug' => 'womens-wear'], [
        'name' => "Women's Fashion",
        'is_active' => true,
    ]);

    $product = Product::create([
        'name' => 'Ceremonial Boubou',
        'slug' => 'ceremonial-boubou-' . Str::random(4),
        'sku' => 'GC-TEST-INV-' . Str::random(4),
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'boubou',
        'base_price' => 80000.00,
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => $product->sku . '-XL',
        'size' => 'XL',
        'color' => 'Gold',
        'color_hex' => '#C5A059',
        'stock_quantity' => 12.00,
        'low_stock_threshold' => 2.00,
        'is_active' => true,
    ]);

    $response = $this->actingAs($admin)->get(route('admin.inventory.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Admin/Inventory/Index')
        ->has('metrics')
        ->where('metrics.totalVariants', fn ($count) => $count >= 1)
        ->has('variants.data')
    );
});

test('admin can view stock movements tab with audit logs', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $category = Category::firstOrCreate(['slug' => 'fabrics'], [
        'name' => "Fabrics & Textiles",
        'is_active' => true,
    ]);

    $product = Product::create([
        'name' => 'Royal Brocade',
        'slug' => 'royal-brocade-' . Str::random(4),
        'sku' => 'GC-FAB-' . Str::random(4),
        'division' => 'fabrics',
        'category_id' => $category->id,
        'product_type' => 'fabric',
        'base_price' => 15000.00,
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => $product->sku . '-BOLT',
        'stock_quantity' => 25.50,
        'length_meters' => 25.50,
        'is_active' => true,
    ]);

    StockMovement::create([
        'product_variant_id' => $variant->id,
        'type' => 'initial',
        'quantity_change' => 25.50,
        'previous_quantity' => 0.00,
        'new_quantity' => 25.50,
        'reference_type' => 'creation',
        'reference_id' => 'INIT-FABRIC',
        'notes' => 'Bolt received at atelier',
        'created_by' => $admin->id,
    ]);

    $response = $this->actingAs($admin)->get(route('admin.inventory.index', ['tab' => 'movements']));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Admin/Inventory/Index')
        ->where('activeTab', 'movements')
        ->has('movements.data')
    );
});

test('admin can execute quick stock adjustment and it logs in audit trail', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $category = Category::firstOrCreate(['slug' => 'womens-wear'], [
        'name' => "Women's Fashion",
        'is_active' => true,
    ]);

    $product = Product::create([
        'name' => 'Silk Kaftan',
        'slug' => 'silk-kaftan-' . Str::random(4),
        'sku' => 'GC-KAF-' . Str::random(4),
        'division' => 'women',
        'category_id' => $category->id,
        'product_type' => 'kaftan',
        'base_price' => 60000.00,
        'status' => 'active',
    ]);

    $variant = ProductVariant::create([
        'product_id' => $product->id,
        'sku' => $product->sku . '-M',
        'size' => 'M',
        'stock_quantity' => 10.00,
        'is_active' => true,
    ]);

    // 1. Post a restock (purchase) adjustment (+5)
    $response = $this->actingAs($admin)->post(route('admin.inventory.adjust'), [
        'product_variant_id' => $variant->id,
        'type' => 'purchase',
        'quantity_change' => 5,
        'notes' => 'Restock from tailor production batch #42',
    ]);

    $response->assertSessionHas('success');

    $variant->refresh();
    expect((float) $variant->stock_quantity)->toBe(15.00);

    $movement = StockMovement::where('product_variant_id', $variant->id)
        ->where('type', 'purchase')
        ->latest('id')
        ->first();

    expect($movement)->not->toBeNull();
    expect((float) $movement->quantity_change)->toBe(5.00);
    expect((float) $movement->previous_quantity)->toBe(10.00);
    expect((float) $movement->new_quantity)->toBe(15.00);
    expect($movement->created_by)->toBe($admin->id);
    expect($movement->notes)->toBe('Restock from tailor production batch #42');

    // 2. Post a damage reduction
    $this->actingAs($admin)->post(route('admin.inventory.adjust'), [
        'product_variant_id' => $variant->id,
        'type' => 'damage',
        'quantity_change' => 2, // Positive 2 should be deducted
        'notes' => 'Flawed embroidery during fitting',
    ]);

    $variant->refresh();
    expect((float) $variant->stock_quantity)->toBe(13.00);

    $damageMovement = StockMovement::where('product_variant_id', $variant->id)
        ->where('type', 'damage')
        ->first();

    expect($damageMovement)->not->toBeNull();
    expect((float) $damageMovement->quantity_change)->toBe(-2.00);
    expect((float) $damageMovement->new_quantity)->toBe(13.00);
});

test('quick stock adjustment requires valid inputs', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $response = $this->actingAs($admin)->post(route('admin.inventory.adjust'), [
        'product_variant_id' => 999999,
        'type' => 'invalid_type',
        'quantity_change' => 0,
        'notes' => '',
    ]);

    $response->assertSessionHasErrors(['product_variant_id', 'type', 'quantity_change', 'notes']);
});
