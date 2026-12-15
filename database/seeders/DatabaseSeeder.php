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
     * Seed the application's database with rich brand catalogue data.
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
        if (! $admin->is_admin) {
            $admin->forceFill(['is_admin' => true])->save();
        }

        // 2. Nigerian Shipping Zones
        $zones = [
            [
                'name' => 'Kaduna Metropolitan & Environs (Atelier Express)',
                'states' => ['Kaduna'],
                'base_rate' => 2000.00,
                'estimated_delivery_days' => 1,
            ],
            [
                'name' => 'Lagos State (Express & Standard)',
                'states' => ['Lagos'],
                'base_rate' => 2500.00,
                'estimated_delivery_days' => 1,
            ],
            [
                'name' => 'North-Central & FCT Abuja',
                'states' => ['Federal Capital Territory', 'Abuja', 'Kogi', 'Kwara', 'Nasarawa', 'Niger', 'Plateau', 'Benue'],
                'base_rate' => 5000.00,
                'estimated_delivery_days' => 3,
            ],
            [
                'name' => 'North-West Zone',
                'states' => ['Kano', 'Katsina', 'Kebbi', 'Jigawa', 'Sokoto', 'Zamfara'],
                'base_rate' => 3500.00,
                'estimated_delivery_days' => 2,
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
                'base_rate' => 5000.00,
                'estimated_delivery_days' => 3,
            ],
            [
                'name' => 'South-South Zone',
                'states' => ['Rivers', 'Delta', 'Edo', 'Akwa Ibom', 'Cross River', 'Bayelsa'],
                'base_rate' => 5000.00,
                'estimated_delivery_days' => 3,
            ],
            [
                'name' => 'North-East Zone',
                'states' => ['Bauchi', 'Borno', 'Gombe', 'Taraba', 'Yobe', 'Adamawa'],
                'base_rate' => 5500.00,
                'estimated_delivery_days' => 4,
            ],
        ];

        foreach ($zones as $zoneData) {
            ShippingZone::updateOrCreate(
                ['name' => $zoneData['name']],
                $zoneData
            );
        }

        // 3. Product Categories
        $catPleats = Category::firstOrCreate(['slug' => 'pleated-skirts'], [
            'name' => 'Pleated Skirts',
            'description' => 'Bespoke accordion, knife pleat, and sunray skirts in midi and maxi cuts.',
            'is_active' => true,
        ]);

        $catFabrics = Category::firstOrCreate(['slug' => 'fabrics-materials'], [
            'name' => 'Fabrics & Textiles',
            'description' => 'Raw silks, brocades, damasks, and Swiss laces sold with decimal metre precision.',
            'is_active' => true,
        ]);

        $catHeadwear = Category::firstOrCreate(['slug' => 'headwear'], [
            'name' => 'Fascinators & Auto-Gele',
            'description' => 'Handcrafted royal millinery, sculpted sinamay fascinators, and bespoke auto-gele caps.',
            'is_active' => true,
        ]);

        $catWomen = Category::firstOrCreate(['slug' => 'womens-fashion'], [
            'name' => "Women's Fashion",
            'description' => 'Luxury occasion dresses, boubous, and ready-to-wear ensembles.',
            'is_active' => true,
        ]);

        $catMen = Category::firstOrCreate(['slug' => 'mens-fashion'], [
            'name' => "Men's Fashion",
            'description' => 'Senators, kaftans, tailored agbadas, and northern occasion wear.',
            'is_active' => true,
        ]);

        $catReadyToWear = Category::firstOrCreate(['slug' => 'ready-to-wear'], [
            'name' => 'Ready-to-Wear',
            'description' => 'Instant-luxury silhouettes tailored for celebratory gatherings and daily elegance.',
            'is_active' => true,
        ]);

        // ==========================================
        // 4. RICH PRODUCT CATALOGUE
        // ==========================================

        // --- PLEATED SKIRTS COLLECTION ---

        // P1: Golden Champagne Pleated Midi Skirt
        $p1 = Product::updateOrCreate(
            ['slug' => 'golden-champagne-pleated-midi-skirt'],
            [
                'name' => 'Golden Champagne Pleated Midi Skirt',
                'sku' => 'GC-WOM-PLT-002',
                'division' => 'women',
                'category_id' => $catPleats->id,
                'product_type' => 'pleated-skirt',
                'audience' => 'women',
                'description' => 'High-waisted metallic champagne pleated midi skirt with an elasticated waistband and luxury cascading drape.',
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
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-002-S-GOLD'], [
            'product_id' => $p1->id, 'size' => 'S', 'color' => 'Champagne Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 8.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-002-M-GOLD'], [
            'product_id' => $p1->id, 'size' => 'M', 'color' => 'Champagne Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 12.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-002-L-GOLD'], [
            'product_id' => $p1->id, 'size' => 'L', 'color' => 'Champagne Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 6.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // P2: Royal Emerald Green Accordion Maxi Skirt
        $p2 = Product::updateOrCreate(
            ['slug' => 'royal-emerald-green-accordion-maxi-skirt'],
            [
                'name' => 'Royal Emerald Green Accordion Maxi Skirt',
                'sku' => 'GC-WOM-PLT-005',
                'division' => 'women',
                'category_id' => $catPleats->id,
                'product_type' => 'pleated-skirt',
                'audience' => 'women',
                'description' => 'Floor-sweeping accordion pleated skirt crafted in Glows Collections signature Royal Emerald Green with shimmering satin sheen.',
                'base_price' => 45000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => '100% Micro-Pleat Royal Satin',
                'fit' => 'High-Rise Floor Maxi',
                'care_instructions' => 'Dry clean or steam press',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-005-S-EMERALD'], [
            'product_id' => $p2->id, 'size' => 'S', 'color' => 'Royal Emerald', 'color_hex' => '#0A5C36', 'stock_quantity' => 6.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-005-M-EMERALD'], [
            'product_id' => $p2->id, 'size' => 'M', 'color' => 'Royal Emerald', 'color_hex' => '#0A5C36', 'stock_quantity' => 10.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-005-L-EMERALD'], [
            'product_id' => $p2->id, 'size' => 'L', 'color' => 'Royal Emerald', 'color_hex' => '#0A5C36', 'stock_quantity' => 4.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // P3: Midnight Obsidian Sunray Pleated Skirt
        $p3 = Product::updateOrCreate(
            ['slug' => 'midnight-obsidian-sunray-pleated-skirt'],
            [
                'name' => 'Midnight Obsidian Sunray Pleated Skirt',
                'sku' => 'GC-WOM-PLT-006',
                'division' => 'women',
                'category_id' => $catPleats->id,
                'product_type' => 'pleated-skirt',
                'audience' => 'women',
                'description' => 'Dramatic sunray knife-pleated skirt with gold threading woven into a deep midnight noir fabric.',
                'base_price' => 42000.00,
                'sale_price' => 38000.00,
                'primary_image' => 'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Metallic Lurex Chiffon Pleat',
                'fit' => 'Midi Flared Silhouette',
                'care_instructions' => 'Hand wash cold',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-006-M-BLACK'], [
            'product_id' => $p3->id, 'size' => 'M', 'color' => 'Midnight Black', 'color_hex' => '#111827', 'stock_quantity' => 9.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-WOM-PLT-006-L-BLACK'], [
            'product_id' => $p3->id, 'size' => 'L', 'color' => 'Midnight Black', 'color_hex' => '#111827', 'stock_quantity' => 7.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // --- FABRICS & TEXTILES (Sold with Decimal Metre Precision) ---

        // P4: Pure Italian Raw Silk Brocade (Per Metre)
        $p4 = Product::updateOrCreate(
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
                'is_new_arrival' => false,
                'status' => 'active',
                'materials' => '100% Silk with Lurex Weave (60 inch width)',
                'fit' => 'Sold by running metre length',
                'care_instructions' => 'Dry clean only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-FAB-SILK-003-BOLT-1'], [
            'product_id' => $p4->id, 'size' => 'Per Metre', 'color' => 'Emerald & Gold', 'color_hex' => '#0A5C36', 'stock_quantity' => 85.50, 'low_stock_threshold' => 10.00, 'is_active' => true,
        ]);

        // P5: Royal Swiss Voile Lace with Hand-Beaded Pearls (Per Metre)
        $p5 = Product::updateOrCreate(
            ['slug' => 'royal-swiss-voile-lace-per-metre'],
            [
                'name' => 'Royal Swiss Voile Lace with Hand-Beaded Pearls (Per Metre)',
                'sku' => 'GC-FAB-SWISS-007',
                'division' => 'fabrics',
                'category_id' => $catFabrics->id,
                'product_type' => 'fabric',
                'audience' => 'women',
                'description' => 'Exquisite St. Gallen Swiss cotton voile lace featuring intricate scallop borders, seeded ivory pearls, and delicate gold lurex filigree.',
                'base_price' => 24500.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => '100% Swiss Cotton Voile with Freshwater Seed Pearls',
                'fit' => '54 inch fabric bolt width',
                'care_instructions' => 'Delicate hand wash or specialist dry clean',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-FAB-SWISS-007-WHITE'], [
            'product_id' => $p5->id, 'size' => 'Per Metre', 'color' => 'Pure Ivory & Gold', 'color_hex' => '#FAF8F5', 'stock_quantity' => 64.00, 'low_stock_threshold' => 8.00, 'is_active' => true,
        ]);

        // P6: Heavy Duchess Silk Satin (Per Metre)
        $p6 = Product::updateOrCreate(
            ['slug' => 'heavy-duchess-silk-satin-per-metre'],
            [
                'name' => 'Heavy Duchess Silk Satin (Per Metre)',
                'sku' => 'GC-FAB-DSAT-008',
                'division' => 'fabrics',
                'category_id' => $catFabrics->id,
                'product_type' => 'fabric',
                'audience' => 'unisex',
                'description' => 'Ultra-dense 320gsm Duchess satin with non-crease memory and lustrous pearl sheen, ideal for structured ballgowns and tailored kaftans.',
                'base_price' => 12500.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Heavy Duchess Silk Blend (58 inch width)',
                'fit' => 'Sold by running metre length',
                'care_instructions' => 'Steam press or dry clean',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-FAB-DSAT-008-EMERALD'], [
            'product_id' => $p6->id, 'size' => 'Per Metre', 'color' => 'Emerald Green', 'color_hex' => '#0A5C36', 'stock_quantity' => 120.00, 'low_stock_threshold' => 15.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-FAB-DSAT-008-GOLD'], [
            'product_id' => $p6->id, 'size' => 'Per Metre', 'color' => 'Radiant Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 95.00, 'low_stock_threshold' => 15.00, 'is_active' => true,
        ]);

        // --- HEADWEAR: AUTO-GELE & FASCINATORS ---

        // P7: Handcrafted Emerald Royal Auto-Gele
        $p7 = Product::updateOrCreate(
            ['slug' => 'handcrafted-emerald-royal-auto-gele'],
            [
                'name' => 'Handcrafted Emerald Royal Auto-Gele',
                'sku' => 'GC-HDW-GEL-004',
                'division' => 'headwear',
                'category_id' => $catHeadwear->id,
                'product_type' => 'auto-gele',
                'audience' => 'women',
                'description' => 'Ready-to-wear architectural pleated auto-gele with adjustable Velcro strap and hand-sewn Swarovski crystal accents.',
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
        ProductVariant::updateOrCreate(['sku' => 'GC-HDW-GEL-004-OS-EMERALD'], [
            'product_id' => $p7->id, 'size' => 'Free Size', 'color' => 'Royal Emerald', 'color_hex' => '#0A5C36', 'stock_quantity' => 12.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // P8: Champagne Gold Sculpted Sinamay Fascinator
        $p8 = Product::updateOrCreate(
            ['slug' => 'champagne-gold-sculpted-sinamay-fascinator'],
            [
                'name' => 'Champagne Gold Sculpted Sinamay Fascinator',
                'sku' => 'GC-HDW-FAS-009',
                'division' => 'headwear',
                'category_id' => $catHeadwear->id,
                'product_type' => 'fascinator',
                'audience' => 'women',
                'description' => 'Statement royal wedding fascinator featuring triple-sculpted abaca sinamay loops, ostrich quills, and hand-embroidered veil mesh.',
                'base_price' => 55000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Triple-weave Sinamay, Ostrich Spine, French Veiling',
                'fit' => 'Comfort Headband with Securing Comb',
                'care_instructions' => 'Keep dry; store in dedicated hat case',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-HDW-FAS-009-OS-GOLD'], [
            'product_id' => $p8->id, 'size' => 'Free Size', 'color' => 'Champagne Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 8.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // P9: Royal Ascot Obsidian Black & Gold Millinery Disc
        $p9 = Product::updateOrCreate(
            ['slug' => 'royal-ascot-obsidian-black-gold-millinery-disc'],
            [
                'name' => 'Royal Ascot Obsidian Black & Gold Millinery Disc',
                'sku' => 'GC-HDW-FAS-010',
                'division' => 'headwear',
                'category_id' => $catHeadwear->id,
                'product_type' => 'fascinator',
                'audience' => 'women',
                'description' => 'Saucer-style wide tilt fascinator crowned with gold-gilded crinoline waves and a Swarovski crystal centerpiece.',
                'base_price' => 62000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Structured Crinoline with 24k Gold leaf tipping',
                'fit' => 'Tilt Headband (Right side wear)',
                'care_instructions' => 'Dust with soft microfibre cloth',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-HDW-FAS-010-OS-BLACK'], [
            'product_id' => $p9->id, 'size' => 'Free Size', 'color' => 'Obsidian & Gold', 'color_hex' => '#111827', 'stock_quantity' => 6.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // --- READY-TO-WEAR & OCCASION DRESSES ---

        // P10: Asymmetric Emerald Silk Crepe Boubou
        $p10 = Product::updateOrCreate(
            ['slug' => 'asymmetric-emerald-silk-crepe-boubou'],
            [
                'name' => 'Asymmetric Emerald Silk Crepe Boubou',
                'sku' => 'GC-RTW-BOU-011',
                'division' => 'ready-to-wear',
                'category_id' => $catReadyToWear->id,
                'product_type' => 'boubou',
                'audience' => 'women',
                'description' => 'Regal flowing maxi boubou gown with an asymmetric neckline, side slit, and hand-embroidered gold bullion thread detail on the cuffs.',
                'base_price' => 75000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Pure Silk Crepe with Metallic Bullion Embroidery',
                'fit' => 'Relaxed Regal Kaftan Fit (Free Size)',
                'care_instructions' => 'Dry clean only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-RTW-BOU-011-FREE-EMERALD'], [
            'product_id' => $p10->id, 'size' => 'Free Size', 'color' => 'Royal Emerald', 'color_hex' => '#0A5C36', 'stock_quantity' => 15.00, 'low_stock_threshold' => 3.00, 'is_active' => true,
        ]);

        // P11: Monarch Gold Pleated Kaftan Maxi Dress
        $p11 = Product::updateOrCreate(
            ['slug' => 'monarch-gold-pleated-kaftan-maxi-dress'],
            [
                'name' => 'Monarch Gold Pleated Kaftan Maxi Dress',
                'sku' => 'GC-RTW-KAF-012',
                'division' => 'ready-to-wear',
                'category_id' => $catReadyToWear->id,
                'product_type' => 'kaftan',
                'audience' => 'women',
                'description' => 'Opulent metallic gold pleated kaftan gown with kimono sleeves and detachable crystal-embellished sash.',
                'base_price' => 88000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Lustrous Pleated Lurex Lamé',
                'fit' => 'Flowing Monarch Silhouette',
                'care_instructions' => 'Steam press only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-RTW-KAF-012-FREE-GOLD'], [
            'product_id' => $p11->id, 'size' => 'Free Size', 'color' => 'Champagne Gold', 'color_hex' => '#C5A059', 'stock_quantity' => 10.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // --- MEN'S OCCASION WEAR & SENATORS ---

        // P12: Embroidered Senator Occasion Kaftan
        $p12 = Product::updateOrCreate(
            ['slug' => 'embroidered-senator-occasion-kaftan'],
            [
                'name' => 'Embroidered Senator Occasion Kaftan',
                'sku' => 'GC-MEN-SEN-001',
                'division' => 'men',
                'category_id' => $catMen->id,
                'product_type' => 'senator',
                'audience' => 'men',
                'description' => 'Tailored from premium cashmere wool blend with intricate chest embroidery and matching slim-cut trousers.',
                'base_price' => 65000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => false,
                'status' => 'active',
                'materials' => 'Super 120s Cashmere Wool Blend',
                'fit' => 'Tailored Slim Fit',
                'care_instructions' => 'Dry clean only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-SEN-001-M-EMERALD'], [
            'product_id' => $p12->id, 'size' => 'M', 'color' => 'Emerald Green', 'color_hex' => '#0A5C36', 'stock_quantity' => 8.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-SEN-001-L-EMERALD'], [
            'product_id' => $p12->id, 'size' => 'L', 'color' => 'Emerald Green', 'color_hex' => '#0A5C36', 'stock_quantity' => 7.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-SEN-001-XL-EMERALD'], [
            'product_id' => $p12->id, 'size' => 'XL', 'color' => 'Emerald Green', 'color_hex' => '#0A5C36', 'stock_quantity' => 5.00, 'low_stock_threshold' => 2.00, 'is_active' => true,
        ]);

        // P13: Royal Kaduna 3-Piece Agbada Grand Ensemble
        $p13 = Product::updateOrCreate(
            ['slug' => 'royal-kaduna-3-piece-agbada-ensemble'],
            [
                'name' => 'Royal Kaduna 3-Piece Agbada Grand Ensemble',
                'sku' => 'GC-MEN-AGB-013',
                'division' => 'men',
                'category_id' => $catMen->id,
                'product_type' => 'agbada',
                'audience' => 'men',
                'description' => 'Monumental three-piece ceremonial Agbada tailored from imported Swiss damask, featuring dense hand-drawn chest embroidery in matte gold.',
                'base_price' => 145000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => '100% Cotton Swiss Getzner Damask with Matte Gold Embroidery',
                'fit' => 'Grand Regal Agbada Fit (Complete with inner Kaftan & Pants)',
                'care_instructions' => 'Professional dry clean only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-AGB-013-L-WHITE'], [
            'product_id' => $p13->id, 'size' => 'L', 'color' => 'Ivory & Gold', 'color_hex' => '#FAF8F5', 'stock_quantity' => 5.00, 'low_stock_threshold' => 1.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-AGB-013-XL-WHITE'], [
            'product_id' => $p13->id, 'size' => 'XL', 'color' => 'Ivory & Gold', 'color_hex' => '#FAF8F5', 'stock_quantity' => 4.00, 'low_stock_threshold' => 1.00, 'is_active' => true,
        ]);

        // P14: Monochrome Obsidian Double-Breasted Tailored Suit
        $p14 = Product::updateOrCreate(
            ['slug' => 'monochrome-obsidian-double-breasted-suit'],
            [
                'name' => 'Monochrome Obsidian Double-Breasted Tailored Suit',
                'sku' => 'GC-MEN-SUT-014',
                'division' => 'men',
                'category_id' => $catMen->id,
                'product_type' => 'suit',
                'audience' => 'men',
                'description' => 'Precision-tailored 6-button double-breasted suit jacket and pleated high-rise trousers with satin peak lapels.',
                'base_price' => 120000.00,
                'sale_price' => null,
                'primary_image' => 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'is_new_arrival' => true,
                'status' => 'active',
                'materials' => 'Super 140s Italian Wool Worsted',
                'fit' => 'European Structured Slim Fit',
                'care_instructions' => 'Dry clean only',
            ]
        );
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-SUT-014-40R'], [
            'product_id' => $p14->id, 'size' => '40R (M)', 'color' => 'Midnight Obsidian', 'color_hex' => '#111827', 'stock_quantity' => 6.00, 'low_stock_threshold' => 1.00, 'is_active' => true,
        ]);
        ProductVariant::updateOrCreate(['sku' => 'GC-MEN-SUT-014-42R'], [
            'product_id' => $p14->id, 'size' => '42R (L)', 'color' => 'Midnight Obsidian', 'color_hex' => '#111827', 'stock_quantity' => 5.00, 'low_stock_threshold' => 1.00, 'is_active' => true,
        ]);
    }
}
