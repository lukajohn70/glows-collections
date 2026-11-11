<?php

namespace App\Actions\Invoices;

use App\Models\InvoiceSequence;
use Illuminate\Support\Facades\DB;

class GenerateInvoiceSequenceAction
{
    /**
     * Safely generates the next sequential invoice number using a pessimistic lock.
     * Format: GC-INV-{YYYY}-{000001}
     */
    public function execute(?int $year = null): string
    {
        $year = $year ?? (int) date('Y');

        return DB::transaction(function () use ($year) {
            $sequence = InvoiceSequence::where('year', $year)
                ->lockForUpdate()
                ->first();

            if (! $sequence) {
                $sequence = InvoiceSequence::create([
                    'year' => $year,
                    'current_number' => 0,
                ]);
            }

            $sequence->increment('current_number');

            return sprintf('GC-INV-%04d-%06d', $year, $sequence->current_number);
        });
    }
}
