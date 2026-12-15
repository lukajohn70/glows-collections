<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BankTransferSubmission extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'order_id',
        'pending_checkout_id',
        'amount_submitted',
        'transfer_date',
        'sender_name',
        'bank_name',
        'session_reference',
        'proof_file_path',
        'verification_status',
        'reviewed_by',
        'rejection_reason',
        'reviewed_at',
    ];

    protected $casts = [
        'amount_submitted' => 'decimal:2',
        'transfer_date' => 'date',
        'reviewed_at' => 'datetime',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function pendingCheckout(): BelongsTo
    {
        return $this->belongsTo(PendingCheckout::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
