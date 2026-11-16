<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerLoyaltyController extends Controller
{
    /**
     * Display the customer loyalty dashboard, tier status, and points history.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $account = LoyaltyAccount::getOrCreateForUser($user);
        $transactions = $account->transactions()->latest()->take(25)->get();

        // Calculate progress to next tier
        $nextTier = match ($account->tier) {
            LoyaltyAccount::TIER_BRONZE => [
                'name' => 'Silver Atelier Member',
                'target' => LoyaltyAccount::THRESHOLD_SILVER,
                'perk' => '1.25x Points + 2% Order Discount',
            ],
            LoyaltyAccount::TIER_SILVER => [
                'name' => 'Gold Prestige Patron',
                'target' => LoyaltyAccount::THRESHOLD_GOLD,
                'perk' => '1.5x Points + 5% Order Discount',
            ],
            LoyaltyAccount::TIER_GOLD => [
                'name' => 'Kaduna VIP Sovereign',
                'target' => LoyaltyAccount::THRESHOLD_KADUNA_VIP,
                'perk' => '2.0x Points + 10% VIP Discount + Priority Tailoring',
            ],
            default => null,
        };

        $progressPercent = 100;
        if ($nextTier) {
            $progressPercent = min(100, round(((float) $account->lifetime_spend / $nextTier['target']) * 100, 1));
        }

        return Inertia::render('Customer/Loyalty', [
            'account' => [
                'id' => $account->id,
                'tier' => $account->tier,
                'tier_label' => $account->tier_label,
                'points_balance' => $account->points_balance,
                'lifetime_spend' => (float) $account->lifetime_spend,
                'referral_code' => $account->referral_code,
                'monetary_value' => $account->monetary_value,
                'multiplier' => $account->multiplier,
                'perk_discount_percent' => $account->perk_discount_percent,
            ],
            'nextTier' => $nextTier ? array_merge($nextTier, ['progress_percent' => $progressPercent]) : null,
            'transactions' => $transactions,
        ]);
    }

    /**
     * Apply a referral code to link a friend and earn referral bonus points.
     */
    public function applyReferral(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'referral_code' => 'required|string|max:32',
        ]);

        $user = $request->user();
        $account = LoyaltyAccount::getOrCreateForUser($user);

        if ($account->referred_by_id) {
            return back()->withErrors(['referral' => 'You have already redeemed a referral code.']);
        }

        $code = strtoupper(trim($validated['referral_code']));
        if ($code === $account->referral_code) {
            return back()->withErrors(['referral' => 'You cannot use your own referral code.']);
        }

        $referrerAccount = LoyaltyAccount::where('referral_code', $code)->first();
        if (! $referrerAccount) {
            return back()->withErrors(['referral' => 'Invalid referral code entered.']);
        }

        // Link referral
        $account->referred_by_id = $referrerAccount->user_id;
        $bonusPoints = 200; // ₦2,000 value welcome bonus

        $account->points_balance += $bonusPoints;
        $account->save();

        $account->transactions()->create([
            'points_change' => $bonusPoints,
            'type' => 'referral_bonus',
            'description' => "Welcome bonus for joining via {$referrerAccount->user->name}'s referral",
            'reference_id' => $code,
        ]);

        // Reward referrer with bonus points
        $referrerAccount->points_balance += $bonusPoints;
        $referrerAccount->save();

        $referrerAccount->transactions()->create([
            'points_change' => $bonusPoints,
            'type' => 'referral_bonus',
            'description' => "Referral reward: {$user->name} joined using your code",
            'reference_id' => $account->referral_code,
        ]);

        return back()->with('success', "Referral code applied! You and your friend have received 200 bonus points each (₦2,000 value).");
    }
}
