<?php

use App\Models\Collection;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

test('unauthenticated users cannot access collections management', function () {
    $this->get(route('admin.collections.index'))->assertRedirect(route('login'));
});

test('non-admin users are forbidden from collections', function () {
    $user = User::factory()->create(['email' => 'customer@example.com']);
    $this->actingAs($user)->get(route('admin.collections.index'))->assertForbidden();
});

test('admin can view collections index with product counts', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    Collection::create([
        'name'      => 'Harmattan Luxe ' . Str::random(4),
        'slug'      => 'harmattan-luxe-' . Str::random(5),
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.collections.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Catalogue/Collections')
            ->has('collections')
        );
});

test('admin can launch a new collection with banner upload', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);

    $banner = UploadedFile::fake()->image('harmattan-banner.jpg', 1600, 600);
    $uniqueName = 'Royal Velvet Edit ' . Str::random(4);

    $response = $this->actingAs($admin)->post(route('admin.collections.store'), [
        'name'        => $uniqueName,
        'description' => 'A curated capsule of velvet and brocade styles for the season.',
        'banner_file' => $banner,
        'is_active'   => true,
    ]);

    $response->assertSessionHasNoErrors()->assertSessionHas('success');

    $collection = Collection::where('name', $uniqueName)->first();
    expect($collection)->not->toBeNull();
    expect($collection->banner_image)->not->toBeNull();
    expect($collection->is_active)->toBeTrue();
});

test('admin can launch a collection with a banner URL', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $uniqueName = 'Aso-Oke Heritage ' . Str::random(4);

    $this->actingAs($admin)->post(route('admin.collections.store'), [
        'name'       => $uniqueName,
        'banner_url' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600',
        'is_active'  => false,
    ])->assertSessionHasNoErrors();

    $col = Collection::where('name', $uniqueName)->first();
    expect($col)->not->toBeNull();
    expect($col->is_active)->toBeFalse();
    expect($col->banner_image)->toBe('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600');
});

test('admin can update an existing collection', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $collection = Collection::create([
        'name'      => 'Old Collection ' . Str::random(4),
        'slug'      => 'old-coll-' . Str::random(5),
        'is_active' => true,
    ]);

    $this->actingAs($admin)->post(route('admin.collections.update', $collection->id), [
        'name'        => 'Updated Collection Name',
        'description' => 'Fresh editorial direction for the new season.',
        'is_active'   => true,
    ])->assertSessionHasNoErrors()->assertSessionHas('success');

    $collection->refresh();
    expect($collection->name)->toBe('Updated Collection Name');
    expect($collection->description)->toBe('Fresh editorial direction for the new season.');
});

test('admin can toggle collection publish status', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $collection = Collection::create([
        'name'      => 'Toggle Col ' . Str::random(4),
        'slug'      => 'toggle-col-' . Str::random(5),
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.collections.toggle_status', $collection->id))
        ->assertSessionHas('success');

    $collection->refresh();
    expect($collection->is_active)->toBeFalse();

    $this->actingAs($admin)->patch(route('admin.collections.toggle_status', $collection->id));
    $collection->refresh();
    expect($collection->is_active)->toBeTrue();
});

test('collection creation validates required name', function () {
    $admin = User::factory()->admin()->create(['email' => 'admin@glowscollections.com']);
    $this->actingAs($admin)
        ->post(route('admin.collections.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);
});
