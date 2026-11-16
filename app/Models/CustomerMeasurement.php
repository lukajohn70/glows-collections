<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerMeasurement extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'profile_name',
        'gender',
        'unit',
        'bust_chest',
        'waist',
        'hips',
        'shoulder_width',
        'sleeve_length',
        'neck',
        'arm_hole_bicep',
        'shirt_kaftan_length',
        'trouser_length',
        'thigh_circumference',
        'crotch_rise',
        'agbada_span',
        'head_circumference',
        'additional_notes',
        'is_default',
    ];

    protected $casts = [
        'bust_chest' => 'decimal:2',
        'waist' => 'decimal:2',
        'hips' => 'decimal:2',
        'shoulder_width' => 'decimal:2',
        'sleeve_length' => 'decimal:2',
        'neck' => 'decimal:2',
        'arm_hole_bicep' => 'decimal:2',
        'shirt_kaftan_length' => 'decimal:2',
        'trouser_length' => 'decimal:2',
        'thigh_circumference' => 'decimal:2',
        'crotch_rise' => 'decimal:2',
        'agbada_span' => 'decimal:2',
        'head_circumference' => 'decimal:2',
        'is_default' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Generate a concise summary string of non-empty measurements.
     */
    public function getSummaryAttribute(): string
    {
        $u = $this->unit === 'cm' ? 'cm' : 'in';
        $parts = [];

        if ($this->bust_chest) $parts[] = "Chest/Bust: " . (float)$this->bust_chest . $u;
        if ($this->shoulder_width) $parts[] = "Shoulder: " . (float)$this->shoulder_width . $u;
        if ($this->sleeve_length) $parts[] = "Sleeve: " . (float)$this->sleeve_length . $u;
        if ($this->shirt_kaftan_length) $parts[] = "Length: " . (float)$this->shirt_kaftan_length . $u;
        if ($this->waist) $parts[] = "Waist: " . (float)$this->waist . $u;
        if ($this->hips) $parts[] = "Hips: " . (float)$this->hips . $u;
        if ($this->trouser_length) $parts[] = "Trouser: " . (float)$this->trouser_length . $u;
        if ($this->agbada_span) $parts[] = "Agbada Span: " . (float)$this->agbada_span . $u;

        return implode(' | ', $parts);
    }
}
