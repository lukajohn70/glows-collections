<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pending_checkouts', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('reference')->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('payment_method', ['paystack', 'bank_transfer'])->default('paystack');

            // Customer & Nigerian Delivery Snapshot
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone');
            $table->string('delivery_state');
            $table->string('delivery_lga')->nullable();
            $table->string('delivery_city');
            $table->text('delivery_address');
            $table->string('delivery_landmark')->nullable();
            $table->text('delivery_instructions')->nullable();

            // Cart & Financial Snapshot
            $table->json('cart_snapshot');
            $table->decimal('subtotal', 12, 2);
            $table->string('coupon_code')->nullable();
            $table->decimal('discount_amount', 12, 2)->default(0.00);
            $table->decimal('delivery_fee', 12, 2)->default(0.00);
            $table->decimal('total_amount', 12, 2);

            $table->enum('status', [
                'awaiting_payment',
                'pending_verification',
                'completed',
                'rejected',
                'expired',
            ])->default('awaiting_payment');

            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });

        Schema::table('bank_transfer_submissions', function (Blueprint $table) {
            $table->foreignId('invoice_id')->nullable()->change();
            $table->foreignId('pending_checkout_id')
                ->nullable()
                ->after('order_id')
                ->constrained('pending_checkouts')
                ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bank_transfer_submissions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('pending_checkout_id');
        });

        Schema::dropIfExists('pending_checkouts');
    }
};
