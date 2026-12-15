<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

test('unauthenticated users cannot access category management', function () {
    $this->get(route('admin.categories.index'))->assertRedirect(route('login'));
});

test('non-admin users are forbidden from categories', function () {
    $user = User::factory()->create(['email' => 'customer@example.com']);
    $this->actingAs($user)->get(route('admin.categories.index'))->assertForbidden();
});

test('admin can view categories index with product counts', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    Category::create(['name' => 'Test Boubous', 'slug' => 'test-boubous-' . Str::random(4), 'is_active' => true]);

    $this->actingAs($admin)
        ->get(route('admin.categories.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Catalogue/Categories')
            ->has('categories')
        );
});

test('admin can create a new category', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $image = UploadedFile::fake()->image('fascinators.jpg', 400, 300);
    $uniqueName = 'Fascinators & Auto-Gele ' . Str::random(4);

    $response = $this->actingAs($admin)->post(route('admin.categories.store'), [
        'name'        => $uniqueName,
        'description' => 'Handcrafted headwear from the Glows Collections atelier.',
        'image_file'  => $image,
        'is_active'   => true,
    ]);

    $response->assertSessionHasNoErrors();
    $response->assertSessionHas('success');

    $category = Category::where('name', $uniqueName)->first();
    expect($category)->not->toBeNull();
    expect($category->is_active)->toBeTrue();
    expect($category->image)->not->toBeNull();
});

test('admin can create a category with an image URL', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $uniqueName = 'Pleated Skirts ' . Str::random(4);

    $this->actingAs($admin)->post(route('admin.categories.store'), [
        'name'      => $uniqueName,
        'image_url' => 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800',
        'is_active' => true,
    ])->assertSessionHasNoErrors();

    $cat = Category::where('name', $uniqueName)->first();
    expect($cat)->not->toBeNull();
    expect($cat->image)->toBe('https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800');
});

test('admin can update an existing category', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $category = Category::create([
        'name'      => 'Old Category Name ' . Str::random(4),
        'slug'      => 'old-cat-' . Str::random(5),
        'is_active' => true,
    ]);

    $this->actingAs($admin)->post(route('admin.categories.update', $category->id), [
        'name'        => 'Updated Category Name',
        'description' => 'Updated description',
        'is_active'   => true,
    ])->assertSessionHasNoErrors()->assertSessionHas('success');

    $category->refresh();
    expect($category->name)->toBe('Updated Category Name');
    expect($category->description)->toBe('Updated description');
});

test('admin can toggle category active status', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $category = Category::create([
        'name'      => 'Toggle Cat ' . Str::random(4),
        'slug'      => 'toggle-cat-' . Str::random(5),
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.categories.toggle_status', $category->id))
        ->assertSessionHas('success');

    $category->refresh();
    expect($category->is_active)->toBeFalse();

    $this->actingAs($admin)->patch(route('admin.categories.toggle_status', $category->id));
    $category->refresh();
    expect($category->is_active)->toBeTrue();
});

test('category creation validates required name field', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $this->actingAs($admin)
        ->post(route('admin.categories.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);
});
