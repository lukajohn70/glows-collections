<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'invoice_number',
        'order_id',
        'user_id',
        'invoice_type',
        'customer_name',
        'customer_email',
        'customer_phone',
        'billing_address',
        'delivery_address',
        'currency',
        'subtotal',
        'coupon_code',
        'delivery_fee',
        'discount_amount',
        'tax_amount',
        'total_amount',
        'amount_paid',
        'balance_due',
        'status',
        'issue_date',
        'due_date',
        'terms',
        'notes',
        'pdf_path',
        'created_by',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'delivery_fee' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'balance_due' => 'decimal:2',
        'issue_date' => 'date',
        'due_date' => 'date',
    ];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($invoice) {
            if (empty($invoice->uuid)) {
                $invoice->uuid = (string) Str::uuid();
            }
        });
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function verifiedPayments(): HasMany
    {
        return $this->hasMany(Payment::class)->where('verification_status', 'verified');
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(PaymentReceipt::class);
    }

    public function bankTransferSubmissions(): HasMany
    {
        return $this->hasMany(BankTransferSubmission::class);
    }

    /**
     * Recalculates amount_paid and balance_due strictly derived from verified payments ledger.
     */
    public function recalculateBalance(): void
    {
        $totalVerified = (float) $this->verifiedPayments()->sum('amount');
        $this->amount_paid = $totalVerified;
        $this->balance_due = max(0, (float) $this->total_amount - $totalVerified);

        if ($this->balance_due <= 0 && $this->total_amount > 0) {
            $this->status = 'paid';
        } elseif ($this->amount_paid > 0 && $this->balance_due > 0) {
            $this->status = 'partially_paid';
        } elseif ($this->due_date && $this->due_date->isPast() && $this->status !== 'paid') {
            $this->status = 'overdue';
        }

        $this->save();
    }
}
