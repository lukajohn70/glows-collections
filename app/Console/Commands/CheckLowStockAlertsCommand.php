<?php

namespace App\Console\Commands;

use App\Mail\LowStockAlertMailable;
use App\Models\ProductVariant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class CheckLowStockAlertsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'inventory:check-low-stock {--email= : Recipient email address override}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Scan active inventory variants and dispatch low stock alert email for depleted items';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Scanning inventory variants against low stock thresholds...');

        $variants = ProductVariant::with('product')
            ->where('is_active', true)
            ->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
            ->get();

        if ($variants->isEmpty()) {
            $this->info('All inventory levels are currently above reorder thresholds.');
            return Command::SUCCESS;
        }

        $lowStockItems = [];
        foreach ($variants as $variant) {
            $lowStockItems[] = [
                'variant' => $variant,
                'remaining' => (float) $variant->stock_quantity,
                'threshold' => (float) $variant->low_stock_threshold,
            ];
            $this->warn("Low stock: {$variant->sku} - {$variant->product->name} ({$variant->stock_quantity} left)");
        }

        $recipient = $this->option('email') ?: config('mail.admin_address', 'inventory@glowscollections.com');

        try {
            Mail::to($recipient)->send(new LowStockAlertMailable($lowStockItems));
            $this->info("Low stock alert dispatched to {$recipient} for " . count($lowStockItems) . " items.");
            Log::info("Low stock alert email dispatched to {$recipient}", ['count' => count($lowStockItems)]);
        } catch (\Throwable $e) {
            $this->error("Failed to send low stock alert: {$e->getMessage()}");
            Log::error("Failed to dispatch low stock alert email: {$e->getMessage()}");
            return Command::FAILURE;
        }

        return Command::SUCCESS;
    }
}
