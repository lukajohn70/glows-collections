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
        Schema::create('customer_measurements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('profile_name'); // e.g. "My Agbada Profile", "Wedding Boubou"
            $table->enum('gender', ['women', 'men', 'unisex'])->default('unisex');
            $table->enum('unit', ['inches', 'cm'])->default('inches');

            // Upper Body
            $table->decimal('bust_chest', 6, 2)->nullable();
            $table->decimal('waist', 6, 2)->nullable();
            $table->decimal('hips', 6, 2)->nullable();
            $table->decimal('shoulder_width', 6, 2)->nullable();
            $table->decimal('sleeve_length', 6, 2)->nullable();
            $table->decimal('neck', 6, 2)->nullable();
            $table->decimal('arm_hole_bicep', 6, 2)->nullable();

            // Lengths & Garments
            $table->decimal('shirt_kaftan_length', 6, 2)->nullable();
            $table->decimal('trouser_length', 6, 2)->nullable();
            $table->decimal('thigh_circumference', 6, 2)->nullable();
            $table->decimal('crotch_rise', 6, 2)->nullable();

            // Nigerian Atelier Specialties
            $table->decimal('agbada_span', 6, 2)->nullable(); // Grand Agbada wrist-to-wrist span
            $table->decimal('head_circumference', 6, 2)->nullable(); // Cap, Auto-Gele, Fascinator head circumference

            $table->text('additional_notes')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'is_default']);
        });

        // Add custom_measurements JSON snapshot to order_items
        Schema::table('order_items', function (Blueprint $table) {
            $table->json('custom_measurements')->nullable()->after('variant_details_snapshot');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn('custom_measurements');
        });

        Schema::dropIfExists('customer_measurements');
    }
};
