<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\CouponUsage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCouponController extends Controller
{
    /**
     * Display list of coupons and promotion performance metrics.
     */
    public function index(Request $request): Response
    {
        $coupons = Coupon::withCount('usages')
            ->latest()
            ->paginate(15);

        $totalActive = Coupon::where('is_active', true)->count();
        $totalRedemptions = CouponUsage::count();
        $totalDiscountGiven = (float) CouponUsage::sum('discount_amount');

        return Inertia::render('Admin/Coupons/Index', [
            'coupons' => $coupons,
            'metrics' => [
                'total_active' => $totalActive,
                'total_redemptions' => $totalRedemptions,
                'total_discount_disbursed' => $totalDiscountGiven,
            ],
        ]);
    }

    /**
     * Store a newly created promotional coupon.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:coupons,code',
            'description' => 'nullable|string|max:255',
            'discount_type' => 'required|in:percentage,fixed',
            'discount_value' => 'required|numeric|min:0.01',
            'min_spend' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at',
            'is_active' => 'nullable|boolean',
        ]);

        $validated['code'] = strtoupper(trim($validated['code']));
        $validated['min_spend'] = $validated['min_spend'] ?? 0.00;
        $validated['is_active'] = $request->boolean('is_active', true);

        Coupon::create($validated);

        return back()->with('success', "Promotion coupon '{$validated['code']}' created successfully.");
    }

    /**
     * Toggle active status of a coupon.
     */
    public function toggleStatus(Request $request, int $id): RedirectResponse
    {
        $coupon = Coupon::findOrFail($id);
        $coupon->update(['is_active' => ! $coupon->is_active]);

        $status = $coupon->is_active ? 'activated' : 'deactivated';
        return back()->with('success', "Coupon '{$coupon->code}' has been {$status}.");
    }

    /**
     * Delete a promotional coupon.
     */
    public function destroy(int $id): RedirectResponse
    {
        $coupon = Coupon::findOrFail($id);
        $code = $coupon->code;
        $coupon->delete();

        return back()->with('success', "Coupon '{$code}' deleted.");
    }
}
