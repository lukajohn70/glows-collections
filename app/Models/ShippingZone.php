<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingZone extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'states',
        'base_rate',
        'estimated_delivery_days',
        'is_active',
    ];

    protected $casts = [
        'states' => 'array',
        'base_rate' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public static function findRateForState(string $stateName): ?self
    {
        return static::where('is_active', true)
            ->get()
            ->first(function ($zone) use ($stateName) {
                return in_array(strtolower(trim($stateName)), array_map('strtolower', $zone->states ?? []));
            });
    }
}
