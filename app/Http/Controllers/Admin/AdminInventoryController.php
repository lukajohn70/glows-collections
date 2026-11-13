<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminInventoryController extends Controller
{
    /**
     * Display live inventory ledger and stock movements audit log.
     */
    public function index(Request $request): Response
    {
        $activeTab = $request->input('tab', 'stock');

        // 1. Calculate Executive Metrics
        $totalVariants = ProductVariant::where('is_active', true)->count();
        $totalUnits = (float) ProductVariant::where('is_active', true)->sum('stock_quantity');
        
        $lowStockCount = ProductVariant::where('is_active', true)
            ->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
            ->where('stock_quantity', '>', 0)
            ->count();

        $outOfStockCount = ProductVariant::where('is_active', true)
            ->where('stock_quantity', '<=', 0)
            ->count();

        $valuation = (float) ProductVariant::join('products', 'products.id', '=', 'product_variants.product_id')
            ->where('product_variants.is_active', true)
            ->sum(DB::raw('product_variants.stock_quantity * COALESCE(product_variants.price_override, products.sale_price, products.base_price)'));

        // 2. Tab 1: Live Stock Ledger Query
        $variantsQuery = ProductVariant::with(['product.category'])
            ->where('is_active', true);

        if ($search = $request->input('search')) {
            $variantsQuery->where(function ($q) use ($search) {
                $q->where('sku', 'like', "%{$search}%")
                  ->orWhere('color', 'like', "%{$search}%")
                  ->orWhere('size', 'like', "%{$search}%")
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%")
                         ->orWhere('sku', 'like', "%{$search}%");
                  });
            });
        }

        if ($division = $request->input('division')) {
            $variantsQuery->whereHas('product', function ($pq) use ($division) {
                $pq->where('division', $division);
            });
        }

        if ($stockStatus = $request->input('stock_status')) {
            if ($stockStatus === 'low_stock') {
                $variantsQuery->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
                    ->where('stock_quantity', '>', 0);
            } elseif ($stockStatus === 'out_of_stock') {
                $variantsQuery->where('stock_quantity', '<=', 0);
            } elseif ($stockStatus === 'in_stock') {
                $variantsQuery->whereColumn('stock_quantity', '>', 'low_stock_threshold');
            }
        }

        $variants = $variantsQuery->orderBy('stock_quantity', 'asc')
            ->paginate(15, ['*'], 'variants_page')
            ->withQueryString();

        // 3. Tab 2: Stock Movements Audit Trail Query
        $movementsQuery = StockMovement::with(['variant.product', 'creator'])->latest();

        if ($mSearch = $request->input('movement_search')) {
            $movementsQuery->where(function ($q) use ($mSearch) {
                $q->where('reference_id', 'like', "%{$mSearch}%")
                  ->orWhere('notes', 'like', "%{$mSearch}%")
                  ->orWhereHas('variant', function ($vq) use ($mSearch) {
                      $vq->where('sku', 'like', "%{$mSearch}%")
                         ->orWhereHas('product', function ($pq) use ($mSearch) {
                             $pq->where('name', 'like', "%{$mSearch}%");
                         });
                  });
            });
        }

        if ($type = $request->input('movement_type')) {
            $movementsQuery->where('type', $type);
        }

        $movements = $movementsQuery->paginate(20, ['*'], 'movements_page')
            ->withQueryString();

        return Inertia::render('Admin/Inventory/Index', [
            'activeTab' => $activeTab,
            'metrics' => [
                'totalVariants' => $totalVariants,
                'totalUnits' => $totalUnits,
                'lowStockCount' => $lowStockCount,
                'outOfStockCount' => $outOfStockCount,
                'inventoryValuation' => $valuation,
            ],
            'variants' => $variants,
            'movements' => $movements,
            'filters' => (object) array_filter($request->only([
                'tab', 'search', 'division', 'stock_status', 'movement_search', 'movement_type'
            ])),
        ]);
    }

    /**
     * Record a manual stock adjustment with full audit logging.
     */
    public function adjust(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_variant_id' => 'required|exists:product_variants,id',
            'type' => 'required|in:purchase,adjustment,damage,return',
            'quantity_change' => 'required|numeric|not_in:0',
            'notes' => 'required|string|max:500',
        ]);

        DB::transaction(function () use ($request, $validated) {
            $variant = ProductVariant::where('id', $validated['product_variant_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $oldStock = (float) $variant->stock_quantity;
            $change = (float) $validated['quantity_change'];
            $type = $validated['type'];

            // Ensure damages are registered as deductions
            if ($type === 'damage' && $change > 0) {
                $change = -$change;
            }

            $newStock = max(0, $oldStock + $change);
            $actualChange = $newStock - $oldStock;

            $variant->update([
                'stock_quantity' => $newStock,
            ]);

            StockMovement::create([
                'product_variant_id' => $variant->id,
                'type' => $type,
                'quantity_change' => $actualChange,
                'previous_quantity' => $oldStock,
                'new_quantity' => $newStock,
                'reference_type' => 'manual_admin',
                'reference_id' => 'INV-ADJ-' . strtoupper(Str::random(6)),
                'notes' => $validated['notes'],
                'created_by' => $request->user()?->id,
            ]);
        });

        return back()->with('success', 'Stock adjustment successfully posted to the inventory audit ledger.');
    }
}
