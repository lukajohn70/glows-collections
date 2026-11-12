<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'shipment_reference',
        'courier_name',
        'tracking_number',
        'dispatch_date',
        'estimated_delivery_date',
        'delivered_at',
        'status',
        'shipping_cost',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'dispatch_date' => 'date',
        'estimated_delivery_date' => 'date',
        'delivered_at' => 'datetime',
        'shipping_cost' => 'decimal:2',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
