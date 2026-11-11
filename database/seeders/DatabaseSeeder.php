<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with brand data.
     */
    public function run(): void
    {
        // 1. Admin User
        $admin = User::firstOrCreate(
            ['email' => 'admin@glowscollections.com'],
            [
                'name' => 'Glows Collections Admin',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        // 2. Nigerian Shipping Zones
        $zones = [
            [
                'name' => 'Lagos State (Express & Standard)',
                'states' => ['Lagos'],
                'base_rate' => 2500.00,
                'estimated_delivery_days' => 1,
            ],
            [
                'name' => 'South-West Zone',
                'states' => ['Ogun', 'Oyo', 'Osun', 'Ondo', 'Ekiti'],
                'base_rate' => 4500.00,
                'estimated_delivery_days' => 3,
            ],
            [
                'name' => 'South-East Zone',
                'states' => ['Enugu', 'Anambra', 'Imo', 'Abia', 'Ebonyi'],
                'base_rate' => 5500.00,
                'estimated_delivery_days' => 4,
            ],
            [
                'name' => 'South-South Zone',
                'states' => ['Rivers', 'Delta', 'Edo', 'Akwa Ibom', 'Cross River', 'Bayelsa'],
                'base_rate' => 5500.00,
                'estimated_delivery_days' => 4,
            ],
            [
                'name' => 'North-Central & FCT Abuja',
                'states' => ['Federal Capital Territory', 'Abuja', 'Kogi', 'Kwara', 'Nasarawa', 'Niger', 'Plateau', 'Benue'],
                'base_rate' => 5000.00,
                'estimated_delivery_days' => 3,
            ],
            [
                'name' => 'North-West Zone',
                'states' => ['Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Jigawa', 'Sokoto', 'Zamfara'],
                'base_rate' => 6500.00,
                'estimated_delivery_days' => 5,
            ],
            [
                'name' => 'North-East Zone',
                'states' => ['Bauchi', 'Borno', 'Gombe', 'Taraba', 'Yobe', 'Adamawa'],
                'base_rate' => 7000.00,
                'estimated_delivery_days' => 5,
            ],
        ];

        foreach ($zones as $zoneData) {
            ShippingZone::updateOrCreate(
                ['name' => $zoneData['name']],
                $zoneData
            );
        }

        // 3. Product Categories
        $catMen = Category::firstOrCreate(['slug' => 'mens-fashion'], [
            'name' => "Men's Fashion",
            'description' => 'Senators, kaftans, tailored shirts and occasion wear.',
            'is_active' => true,
        ]);

        $catWomen = Category::firstOrCreate(['slug' => 'womens-fashion'], [
            'name' => "Women's Fashion",
            'description' => 'Luxury occasion dresses, boubous, and ready-to-wear ensembles.',
            'is_active' => true,
        ]);

        $catPleats = Category::firstOrCreate(['slug' => 'pleated-skirts'], [
            'name' => 'Pleated Skirts',
            'description' => 'Bespoke accordian and knife pleat skirts in midi and maxi cuts.',
            'is_active' => true,
        ]);

        $catFabrics = Category::firstOrCreate(['slug' => 'fabrics-materials'], [
            'name' => 'Fabrics & Materials',
            'description' => 'Raw silks, brocades, damasks, and laces sold with decimal metre precision.',
            'is_active' => true,
        ]);

        $catHeadwear = Category::firstOrCreate(['slug' => 'headwear'], [
            'name' => 'Fascinators & Auto-Gele',
            'description' => 'Handcrafted royal millinery, sculpted fascinators, and bespoke auto-gele caps.',
            'is_active' => true,
        ]);

        // 4. Products & Stock Movement
        $p1 = Product::updateOrCreate(
            ['slug' => 'embroidered-senator-occasion-kaftan'],
            [
                'name' => 'Embroidered Senator Occasion Kaftan',
                'sku' => 'GC-MEN-SEN-001',
                'division' => 'men',
                'category_id' => $catMen->id,
                'product_type' => 'senator',
                'audience' => 'men',
                'description' => 'Tailored from premium cashmere wool blend with intricate chest embroidery.',
                'base_price' => 65000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Super 120s Cashmere Wool Blend',
                'fit' => 'Tailored Slim Fit',
                'care_instructions' => 'Dry clean only',
            ]
        );

        $v1_m = ProductVariant::updateOrCreate(
            ['sku' => 'GC-MEN-SEN-001-M-EMERALD'],
            [
                'product_id' => $p1->id,
                'size' => 'M',
                'color' => 'Emerald Green',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 8.00,
                'low_stock_threshold' => 2.00,
                'is_active' => true,
            ]
        );

        $v1_l = ProductVariant::updateOrCreate(
            ['sku' => 'GC-MEN-SEN-001-L-EMERALD'],
            [
                'product_id' => $p1->id,
                'size' => 'L',
                'color' => 'Emerald Green',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 5.00,
                'low_stock_threshold' => 2.00,
                'is_active' => true,
            ]
        );

        // Product 2: Pleated Skirt
        $p2 = Product::updateOrCreate(
            ['slug' => 'golden-champagne-pleated-midi-skirt'],
            [
                'name' => 'Golden Champagne Pleated Midi Skirt',
                'sku' => 'GC-WOM-PLT-002',
                'division' => 'women',
                'category_id' => $catPleats->id,
                'product_type' => 'pleated-skirt',
                'audience' => 'women',
                'description' => 'High-waisted metallic champagne pleated midi skirt with an elasticated waistband.',
                'base_price' => 38500.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => false,
                'status' => 'active',
                'materials' => 'Metallic Satin Accordion Pleat',
                'fit' => 'A-Line Flowing Silhouette',
                'care_instructions' => 'Gentle hand wash cold or steam only',
            ]
        );

        ProductVariant::updateOrCreate(
            ['sku' => 'GC-WOM-PLT-002-S-GOLD'],
            [
                'product_id' => $p2->id,
                'size' => 'S',
                'color' => 'Champagne Gold',
                'color_hex' => '#C5A059',
                'stock_quantity' => 6.00,
                'is_active' => true,
            ]
        );

        ProductVariant::updateOrCreate(
            ['sku' => 'GC-WOM-PLT-002-M-GOLD'],
            [
                'product_id' => $p2->id,
                'size' => 'M',
                'color' => 'Champagne Gold',
                'color_hex' => '#C5A059',
                'stock_quantity' => 10.00,
                'is_active' => true,
            ]
        );

        // Product 3: Fabric sold by metre (Supports decimal cuts e.g. 1.5m, 2.75m)
        $p3 = Product::updateOrCreate(
            ['slug' => 'pure-italian-raw-silk-brocade-per-metre'],
            [
                'name' => 'Pure Italian Raw Silk Brocade (Per Metre)',
                'sku' => 'GC-FAB-SILK-003',
                'division' => 'fabrics',
                'category_id' => $catFabrics->id,
                'product_type' => 'fabric',
                'audience' => 'unisex',
                'description' => 'Heavyweight authentic Italian raw silk with woven gold metallic floral motifs. Sold per metre with decimal precision.',
                'base_price' => 18000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => '100% Silk with Lurex Weave (60 inch width)',
                'fit' => 'Sold by running metre length',
                'care_instructions' => 'Dry clean only',
            ]
        );

        $v3 = ProductVariant::updateOrCreate(
            ['sku' => 'GC-FAB-SILK-003-BOLT-1'],
            [
                'product_id' => $p3->id,
                'size' => 'Per Metre',
                'color' => 'Emerald & Gold',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 85.50, // 85.5 metres available
                'low_stock_threshold' => 10.00,
                'is_active' => true,
            ]
        );

        // Product 4: Handcrafted Auto-Gele Cap
        $p4 = Product::updateOrCreate(
            ['slug' => 'handcrafted-emerald-royal-auto-gele'],
            [
                'name' => 'Handcrafted Emerald Royal Auto-Gele',
                'sku' => 'GC-HDW-GEL-004',
                'division' => 'headwear',
                'category_id' => $catHeadwear->id,
                'product_type' => 'auto-gele',
                'audience' => 'women',
                'description' => 'Ready-to-wear architectural pleated auto-gele with adjustable Velcro strap and hand-sewn pearl crystals.',
                'base_price' => 45000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => false,
                'status' => 'active',
                'materials' => 'Metallic Aso-Oke with Austrian Crystal Embellishment',
                'fit' => 'One Size Fits All (Adjustable)',
                'care_instructions' => 'Store in bespoke hat box provided',
            ]
        );

        ProductVariant::updateOrCreate(
            ['sku' => 'GC-HDW-GEL-004-OS-EMERALD'],
            [
                'product_id' => $p4->id,
                'size' => 'Free Size',
                'color' => 'Royal Emerald',
                'color_hex' => '#0A5C36',
                'stock_quantity' => 12.00,
                'is_active' => true,
            ]
        );
    }
}
