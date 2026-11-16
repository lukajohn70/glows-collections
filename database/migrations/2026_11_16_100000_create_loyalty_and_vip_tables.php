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
        Schema::create('loyalty_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->enum('tier', ['bronze', 'silver', 'gold', 'kaduna_vip'])->default('bronze');
            $table->integer('points_balance')->default(0);
            $table->decimal('lifetime_spend', 12, 2)->default(0.00);
            $table->string('referral_code', 32)->unique();
            $table->foreignId('referred_by_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tier', 'lifetime_spend']);
        });

        Schema::create('loyalty_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('loyalty_account_id')->constrained('loyalty_accounts')->cascadeOnDelete();
            $table->integer('points_change');
            $table->enum('type', ['earned_purchase', 'redeemed_order', 'referral_bonus', 'tier_upgrade', 'manual_adjustment']);
            $table->string('description');
            $table->string('reference_id')->nullable();
            $table->timestamps();

            $table->index(['loyalty_account_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('loyalty_transactions');
        Schema::dropIfExists('loyalty_accounts');
    }
};
