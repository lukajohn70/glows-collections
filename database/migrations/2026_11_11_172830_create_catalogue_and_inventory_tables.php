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
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('collections', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('banner_image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('sku')->unique();
            $table->enum('division', [
                'men',
                'women',
                'ready-to-wear',
                'fabrics',
                'headwear',
                'accessories'
            ])->default('women');
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->foreignId('collection_id')->nullable()->constrained('collections')->nullOnDelete();
            $table->string('product_type')->nullable(); // e.g., 'pleated-skirt', 'fascinator', 'auto-gele', 'fabric'
            $table->enum('audience', ['men', 'women', 'unisex'])->default('women');
            $table->longText('description')->nullable();
            $table->decimal('base_price', 12, 2);
            $table->decimal('sale_price', 12, 2)->nullable();
            $table->string('primary_image')->nullable();
            $table->json('images')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_new_arrival')->default(false);
            $table->enum('status', ['draft', 'active', 'archived'])->default('active');
            $table->string('materials')->nullable();
            $table->string('fit')->nullable();
            $table->text('care_instructions')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();

            $table->index(['division', 'status']);
            $table->index(['category_id', 'status']);
        });

        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('sku')->unique();
            $table->string('size')->nullable(); // e.g., 'S', 'M', 'L', 'XL', 'Free Size'
            $table->string('color')->nullable(); // e.g., 'Emerald Green', 'Champagne Gold'
            $table->string('color_hex', 7)->nullable(); // e.g., '#0A5C36'
            $table->decimal('length_meters', 8, 2)->nullable(); // for fabrics sold by length (e.g. 1.5, 2.75)
            $table->decimal('stock_quantity', 10, 2)->default(0.00); // Supports fractional fabric stock or discrete items
            $table->decimal('low_stock_threshold', 8, 2)->default(5.00);
            $table->decimal('price_override', 12, 2)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['product_id', 'is_active']);
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_variant_id')->constrained('product_variants')->cascadeOnDelete();
            $table->enum('type', ['initial', 'purchase', 'sale', 'adjustment', 'damage', 'return'])->default('adjustment');
            $table->decimal('quantity_change', 10, 2);
            $table->decimal('previous_quantity', 10, 2);
            $table->decimal('new_quantity', 10, 2);
            $table->string('reference_type')->nullable(); // 'order', 'invoice', 'manual_adjustment'
            $table->string('reference_id')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['product_variant_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('product_variants');
        Schema::dropIfExists('products');
        Schema::dropIfExists('collections');
        Schema::dropIfExists('categories');
    }
};
