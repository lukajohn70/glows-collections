<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class PendingCheckout extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'reference',
        'user_id',
        'payment_method',
        'customer_name',
        'customer_email',
        'customer_phone',
        'delivery_state',
        'delivery_lga',
        'delivery_city',
        'delivery_address',
        'delivery_landmark',
        'delivery_instructions',
        'cart_snapshot',
        'subtotal',
        'coupon_code',
        'discount_amount',
        'delivery_fee',
        'total_amount',
        'status',
        'order_id',
        'invoice_id',
        'completed_at',
        'expires_at',
    ];

    protected $casts = [
        'cart_snapshot' => 'array',
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'delivery_fee' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'completed_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
            if (empty($model->reference)) {
                $model->reference = 'GC-PAY-' . strtoupper(Str::random(10));
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function bankTransferSubmissions(): HasMany
    {
        return $this->hasMany(BankTransferSubmission::class);
    }
}
