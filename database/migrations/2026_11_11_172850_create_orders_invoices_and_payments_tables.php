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
        // 1. Shipping Zones
        Schema::create('shipping_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. 'Lagos Mainland', 'Lagos Island', 'South-West', etc.
            $table->json('states'); // ['Lagos'], or ['Oyo', 'Ogun', 'Osun', 'Ondo', 'Ekiti']
            $table->decimal('base_rate', 10, 2);
            $table->integer('estimated_delivery_days')->default(3);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Orders
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            
            // Customer Contact
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone');

            // Delivery Details in Nigeria
            $table->string('delivery_state');
            $table->string('delivery_lga')->nullable();
            $table->string('delivery_city');
            $table->text('delivery_address');
            $table->string('delivery_landmark')->nullable();
            $table->text('delivery_instructions')->nullable();

            // Financial Summaries
            $table->decimal('subtotal', 12, 2);
            $table->decimal('delivery_fee', 10, 2)->default(0.00);
            $table->decimal('discount_amount', 10, 2)->default(0.00);
            $table->decimal('tax_amount', 10, 2)->default(0.00);
            $table->decimal('total_amount', 12, 2);

            // State & Channel
            $table->enum('order_status', [
                'pending_payment',
                'payment_review',
                'confirmed',
                'processing',
                'ready_for_dispatch',
                'dispatched',
                'delivered',
                'cancelled',
                'refunded'
            ])->default('pending_payment');

            $table->enum('order_channel', ['online', 'assisted_whatsapp'])->default('online');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['order_status', 'created_at']);
        });

        // 3. Order Items Snapshot
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->nullOnDelete();

            // Snapshots preserving historical truth
            $table->string('product_name_snapshot');
            $table->string('variant_details_snapshot')->nullable();
            $table->string('sku_snapshot');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('quantity', 10, 2); // Handles fractional metres for fabrics
            $table->decimal('line_total', 12, 2);
            $table->timestamps();
        });

        // 4. Safe Concurrency Invoice Sequences
        Schema::create('invoice_sequences', function (Blueprint $table) {
            $table->unsignedSmallInteger('year')->primary();
            $table->unsignedInteger('current_number')->default(0);
            $table->timestamps();
        });

        // 5. Invoices Table
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('invoice_number')->unique();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->enum('invoice_type', ['standard', 'admin_assisted', 'pro_forma'])->default('standard');
            
            // Client Snapshot
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone');
            $table->text('billing_address')->nullable();
            $table->text('delivery_address')->nullable();

            $table->string('currency', 3)->default('NGN');
            $table->decimal('subtotal', 12, 2);
            $table->decimal('delivery_fee', 10, 2)->default(0.00);
            $table->decimal('discount_amount', 10, 2)->default(0.00);
            $table->decimal('tax_amount', 10, 2)->default(0.00);
            $table->decimal('total_amount', 12, 2);
            $table->decimal('amount_paid', 12, 2)->default(0.00); // Cached balance derived strictly from verified payments
            $table->decimal('balance_due', 12, 2);

            $table->enum('status', [
                'draft',
                'issued',
                'unpaid',
                'partially_paid',
                'paid',
                'overdue',
                'cancelled'
            ])->default('unpaid');

            $table->date('issue_date');
            $table->date('due_date');
            $table->text('terms')->nullable();
            $table->text('notes')->nullable();
            $table->string('pdf_path')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'due_date']);
        });

        // 6. Invoice Items Snapshot
        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();

            $table->string('description_snapshot');
            $table->string('sku_snapshot')->nullable();
            $table->decimal('quantity', 10, 2);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('line_total', 12, 2);
            $table->timestamps();
        });

        // 7. Verified Financial Payments
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();

            $table->enum('payment_method', ['paystack', 'bank_transfer'])->default('paystack');
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('NGN');
            $table->string('transaction_reference')->unique();
            $table->timestamp('payment_date');

            $table->enum('verification_status', ['verified', 'rejected', 'reversed'])->default('verified');
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['invoice_id', 'verification_status']);
        });

        // 8. Payment Gateway Attempts
        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->string('gateway')->default('paystack');
            $table->string('gateway_reference')->unique();
            $table->decimal('amount', 12, 2);
            $table->string('currency', 3)->default('NGN');
            $table->string('transaction_status');
            $table->json('gateway_response')->nullable();
            $table->timestamps();
        });

        // 9. Manual Bank Transfer Submissions
        Schema::create('bank_transfer_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();

            $table->decimal('amount_submitted', 12, 2);
            $table->date('transfer_date');
            $table->string('sender_name');
            $table->string('bank_name')->nullable();
            $table->string('session_reference');
            $table->string('proof_file_path')->nullable(); // Saved to secure private storage

            $table->enum('verification_status', ['submitted', 'under_review', 'verified', 'rejected'])->default('submitted');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['verification_status', 'created_at']);
        });

        // 10. Payment Receipts (Generated strictly AFTER verification)
        Schema::create('payment_receipts', function (Blueprint $table) {
            $table->id();
            $table->string('receipt_number')->unique();
            $table->foreignId('payment_id')->constrained('payments')->cascadeOnDelete();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();

            $table->decimal('amount_received', 12, 2);
            $table->decimal('balance_remaining', 12, 2);
            $table->string('pdf_path')->nullable();
            $table->timestamp('issued_at');
            $table->timestamps();

            $table->index(['invoice_id', 'receipt_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_receipts');
        Schema::dropIfExists('bank_transfer_submissions');
        Schema::dropIfExists('payment_transactions');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('invoice_sequences');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('shipping_zones');
    }
};
