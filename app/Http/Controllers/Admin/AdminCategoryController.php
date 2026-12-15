<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminCategoryController extends Controller
{
    /**
     * List all categories with product counts.
     */
    public function index(): Response
    {
        $categories = Category::withCount('products')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Catalogue/Categories', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a new category.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'image_file'  => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
            'image_url'   => 'nullable|string|url|max:1000',
            'is_active'   => 'boolean',
        ]);

        $imageUrl = null;
        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('categories', 'public');
            $imageUrl = Storage::disk('public')->url($path);
        } elseif (!empty($validated['image_url'])) {
            $imageUrl = $validated['image_url'];
        }

        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug;
        $i = 1;
        while (Category::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        Category::create([
            'name'        => $validated['name'],
            'slug'        => $slug,
            'description' => $validated['description'] ?? null,
            'image'       => $imageUrl,
            'is_active'   => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Category \"{$validated['name']}\" created successfully.");
    }

    /**
     * Update an existing category.
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'image_file'  => 'nullable|image|mimes:jpg,jpeg,png,webp|max:3072',
            'image_url'   => 'nullable|url:http,https|max:1000',
            'is_active'   => 'boolean',
        ]);

        $imageUrl = $category->image;
        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('categories', 'public');
            $imageUrl = Storage::disk('public')->url($path);
        } elseif ($request->filled('image_url')) {
            $imageUrl = $validated['image_url'];
        }

        // Re-slug only if name changed
        $slug = $category->slug;
        if (Str::slug($validated['name']) !== Str::slug($category->name)) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $i = 1;
            while (Category::where('slug', $slug)->where('id', '!=', $id)->exists()) {
                $slug = "{$baseSlug}-{$i}";
                $i++;
            }
        }

        $category->update([
            'name'        => $validated['name'],
            'slug'        => $slug,
            'description' => $validated['description'] ?? null,
            'image'       => $imageUrl,
            'is_active'   => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Category \"{$category->name}\" updated.");
    }

    /**
     * Toggle category active status.
     */
    public function toggleStatus(int $id): RedirectResponse
    {
        $category = Category::findOrFail($id);
        $category->update(['is_active' => !$category->is_active]);

        $state = $category->is_active ? 'ACTIVE' : 'HIDDEN';
        return back()->with('success', "Category \"{$category->name}\" is now {$state}.");
    }
}
