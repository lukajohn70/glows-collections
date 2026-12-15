<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminCollectionController extends Controller
{
    /**
     * List all collections with product counts.
     */
    public function index(): Response
    {
        $collections = Collection::withCount('products')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Catalogue/Collections', [
            'collections' => $collections,
        ]);
    }

    /**
     * Store a new collection.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'description'  => 'nullable|string|max:1000',
            'banner_file'  => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'banner_url'   => 'nullable|string|url|max:1000',
            'is_active'    => 'boolean',
        ]);

        $bannerUrl = null;
        if ($request->hasFile('banner_file')) {
            $path = $request->file('banner_file')->store('collections', 'public');
            $bannerUrl = Storage::disk('public')->url($path);
        } elseif (!empty($validated['banner_url'])) {
            $bannerUrl = $validated['banner_url'];
        }

        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug;
        $i = 1;
        while (Collection::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        Collection::create([
            'name'         => $validated['name'],
            'slug'         => $slug,
            'description'  => $validated['description'] ?? null,
            'banner_image' => $bannerUrl,
            'is_active'    => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Collection \"{$validated['name']}\" launched successfully.");
    }

    /**
     * Update an existing collection.
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $collection = Collection::findOrFail($id);

        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'banner_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'banner_url'  => 'nullable|url:http,https|max:1000',
            'is_active'   => 'boolean',
        ]);

        $bannerUrl = $collection->banner_image;
        if ($request->hasFile('banner_file')) {
            $path = $request->file('banner_file')->store('collections', 'public');
            $bannerUrl = Storage::disk('public')->url($path);
        } elseif ($request->filled('banner_url')) {
            $bannerUrl = $validated['banner_url'];
        }

        $slug = $collection->slug;
        if (Str::slug($validated['name']) !== Str::slug($collection->name)) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $i = 1;
            while (Collection::where('slug', $slug)->where('id', '!=', $id)->exists()) {
                $slug = "{$baseSlug}-{$i}";
                $i++;
            }
        }

        $collection->update([
            'name'         => $validated['name'],
            'slug'         => $slug,
            'description'  => $validated['description'] ?? null,
            'banner_image' => $bannerUrl,
            'is_active'    => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Collection \"{$collection->name}\" updated.");
    }

    /**
     * Toggle collection active/hidden status.
     */
    public function toggleStatus(int $id): RedirectResponse
    {
        $collection = Collection::findOrFail($id);
        $collection->update(['is_active' => !$collection->is_active]);

        $state = $collection->is_active ? 'ACTIVE' : 'HIDDEN';
        return back()->with('success', "Collection \"{$collection->name}\" is now {$state}.");
    }
}
