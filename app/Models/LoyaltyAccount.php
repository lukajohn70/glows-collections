<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class LoyaltyAccount extends Model
{
    use HasFactory;

    public const TIER_BRONZE = 'bronze';
    public const TIER_SILVER = 'silver';
    public const TIER_GOLD = 'gold';
    public const TIER_KADUNA_VIP = 'kaduna_vip';

    public const THRESHOLD_SILVER = 250000.00;
    public const THRESHOLD_GOLD = 1000000.00;
    public const THRESHOLD_KADUNA_VIP = 2500000.00;

    protected $fillable = [
        'user_id',
        'tier',
        'points_balance',
        'lifetime_spend',
        'referral_code',
        'referred_by_id',
    ];

    protected $casts = [
        'points_balance' => 'integer',
        'lifetime_spend' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function referredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'referred_by_id');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(LoyaltyTransaction::class)->latest();
    }

    /**
     * Get or create loyalty account for user with auto-generated referral code.
     */
    public static function getOrCreateForUser(User $user): self
    {
        return static::firstOrCreate(
            ['user_id' => $user->id],
            [
                'tier' => self::TIER_BRONZE,
                'points_balance' => 0,
                'lifetime_spend' => 0.00,
                'referral_code' => 'GLOWS-' . strtoupper(Str::random(6)),
            ]
        );
    }

    /**
     * Points multiplier according to tier.
     */
    public function getMultiplierAttribute(): float
    {
        return match ($this->tier) {
            self::TIER_KADUNA_VIP => 2.0,
            self::TIER_GOLD => 1.5,
            self::TIER_SILVER => 1.25,
            default => 1.0,
        };
    }

    /**
     * Tier VIP discount perk percentage (e.g. 10% for Kaduna VIP).
     */
    public function getPerkDiscountPercentAttribute(): float
    {
        return match ($this->tier) {
            self::TIER_KADUNA_VIP => 10.0,
            self::TIER_GOLD => 5.0,
            self::TIER_SILVER => 2.0,
            default => 0.0,
        };
    }

    /**
     * Title formatted for luxury brand display.
     */
    public function getTierLabelAttribute(): string
    {
        return match ($this->tier) {
            self::TIER_KADUNA_VIP => 'Kaduna VIP Sovereign',
            self::TIER_GOLD => 'Gold Prestige Patron',
            self::TIER_SILVER => 'Silver Atelier Member',
            default => 'Bronze Elegance Member',
        };
    }

    /**
     * Naira equivalent of points balance (100 points = ₦1,000).
     */
    public function getMonetaryValueAttribute(): float
    {
        return ($this->points_balance / 100) * 1000.00;
    }

    /**
     * Record order spend, award points with tier multiplier, and advance tier.
     */
    public function recordOrderSpend(float $amount, string $orderNumber): int
    {
        $newLifetime = (float) $this->lifetime_spend + $amount;
        $earnedBasePoints = (int) floor($amount / 1000); // 1 point per ₦1,000
        $totalEarnedPoints = (int) round($earnedBasePoints * $this->multiplier);

        $this->lifetime_spend = $newLifetime;
        $this->points_balance += $totalEarnedPoints;

        // Check tier progression
        $oldTier = $this->tier;
        $newTier = $this->determineTierForSpend($newLifetime);
        if ($newTier !== $oldTier && $this->isHigherTier($newTier, $oldTier)) {
            $this->tier = $newTier;
            // Bonus points for tier upgrade
            $bonus = match ($newTier) {
                self::TIER_KADUNA_VIP => 1000,
                self::TIER_GOLD => 500,
                self::TIER_SILVER => 250,
                default => 0,
            };
            if ($bonus > 0) {
                $this->points_balance += $bonus;
                $this->transactions()->create([
                    'points_change' => $bonus,
                    'type' => 'tier_upgrade',
                    'description' => "Tier upgrade bonus to {$this->tier_label}",
                    'reference_id' => $orderNumber,
                ]);
            }
        }

        $this->save();

        if ($totalEarnedPoints > 0) {
            $this->transactions()->create([
                'points_change' => $totalEarnedPoints,
                'type' => 'earned_purchase',
                'description' => "Points earned on order {$orderNumber} ({$this->multiplier}x multiplier)",
                'reference_id' => $orderNumber,
            ]);
        }

        return $totalEarnedPoints;
    }

    /**
     * Redeem points against an order.
     */
    public function redeemPoints(int $points, string $orderNumber): float
    {
        if ($points <= 0 || $points > $this->points_balance) {
            return 0.00;
        }

        $discountNaira = ($points / 100) * 1000.00;
        $this->points_balance -= $points;
        $this->save();

        $this->transactions()->create([
            'points_change' => -$points,
            'type' => 'redeemed_order',
            'description' => "Redeemed {$points} points (₦" . number_format($discountNaira, 2) . ") on order {$orderNumber}",
            'reference_id' => $orderNumber,
        ]);

        return $discountNaira;
    }

    protected function determineTierForSpend(float $spend): string
    {
        if ($spend >= self::THRESHOLD_KADUNA_VIP) return self::TIER_KADUNA_VIP;
        if ($spend >= self::THRESHOLD_GOLD) return self::TIER_GOLD;
        if ($spend >= self::THRESHOLD_SILVER) return self::TIER_SILVER;
        return self::TIER_BRONZE;
    }

    protected function isHigherTier(string $candidate, string $current): bool
    {
        $levels = [
            self::TIER_BRONZE => 1,
            self::TIER_SILVER => 2,
            self::TIER_GOLD => 3,
            self::TIER_KADUNA_VIP => 4,
        ];
        return ($levels[$candidate] ?? 0) > ($levels[$current] ?? 0);
    }
}
