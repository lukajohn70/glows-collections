<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvoiceSequence extends Model
{
    protected $primaryKey = 'year';
    public $incrementing = false;

    protected $fillable = [
        'year',
        'current_number',
    ];
}
