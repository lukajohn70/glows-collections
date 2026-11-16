<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'description',
        'discount_type',
        'discount_value',
        'min_spend',
        'max_discount',
        'usage_limit',
        'usage_count',
        'starts_at',
        'expires_at',
        'is_active',
    ];

    protected $casts = [
        'discount_value' => 'decimal:2',
        'min_spend' => 'decimal:2',
        'max_discount' => 'decimal:2',
        'usage_limit' => 'integer',
        'usage_count' => 'integer',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function usages(): HasMany
    {
        return $this->hasMany(CouponUsage::class);
    }

    /**
     * Validate whether coupon is eligible for given cart subtotal and customer.
     */
    public function validateFor(float $subtotal, ?string $customerEmail = null): array
    {
        if (! $this->is_active) {
            return ['valid' => false, 'message' => 'This coupon is no longer active.'];
        }

        if ($this->starts_at && now()->lt($this->starts_at)) {
            return ['valid' => false, 'message' => 'This coupon promotion has not started yet.'];
        }

        if ($this->expires_at && now()->gt($this->expires_at)) {
            return ['valid' => false, 'message' => 'This coupon promotion has expired.'];
        }

        if ($this->usage_limit && $this->usage_count >= $this->usage_limit) {
            return ['valid' => false, 'message' => 'This coupon has reached its maximum usage limit.'];
        }

        if ($subtotal < (float) $this->min_spend) {
            $minFormatted = number_format((float) $this->min_spend, 2);
            return [
                'valid' => false,
                'message' => "Order minimum spend of ₦{$minFormatted} is required to apply coupon '{$this->code}'.",
            ];
        }

        if ($customerEmail) {
            $alreadyUsed = $this->usages()->where('customer_email', $customerEmail)->exists();
            if ($alreadyUsed && $this->usage_limit === 1) {
                return ['valid' => false, 'message' => 'You have already used this coupon code.'];
            }
        }

        $discount = $this->calculateDiscount($subtotal);

        return [
            'valid' => true,
            'discount' => $discount,
            'message' => "Coupon '{$this->code}' applied successfully.",
        ];
    }

    /**
     * Compute actual discount amount for a given subtotal.
     */
    public function calculateDiscount(float $subtotal): float
    {
        if ($this->discount_type === 'percentage') {
            $discount = round(($subtotal * (float) $this->discount_value) / 100, 2);
            if ($this->max_discount && $discount > (float) $this->max_discount) {
                $discount = (float) $this->max_discount;
            }
            return $discount;
        }

        // Fixed NGN discount
        return min((float) $this->discount_value, $subtotal);
    }
}
