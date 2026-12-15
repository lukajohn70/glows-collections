<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $slugImageMap = [
            'golden-champagne-pleated-midi-skirt' => '/images/catalogue/pleated-skirt-champagne.jpg',
            'royal-emerald-green-accordion-maxi-skirt' => '/images/catalogue/velvet-gown-emerald.jpg',
            'midnight-obsidian-sunray-pleated-skirt' => '/images/catalogue/pleated-skirt-champagne.jpg',
            'pure-italian-raw-silk-brocade-per-metre' => '/images/catalogue/fabric-raw-silk-brocade.jpg',
            'royal-swiss-voile-lace-per-metre' => '/images/catalogue/fabric-raw-silk-brocade.jpg',
            'heavy-duchess-silk-satin-per-metre' => '/images/catalogue/pleated-skirt-champagne.jpg',
            'handcrafted-emerald-royal-auto-gele' => '/images/catalogue/auto-gele-emerald.jpg',
            'champagne-gold-sculpted-sinamay-fascinator' => '/images/catalogue/fascinator-blush-gold.jpg',
            'royal-ascot-obsidian-black-gold-millinery-disc' => '/images/catalogue/fascinator-blush-gold.jpg',
            'asymmetric-emerald-silk-crepe-boubou' => '/images/catalogue/velvet-gown-emerald.jpg',
            'monarch-gold-pleated-kaftan-maxi-dress' => '/images/catalogue/hero-editorial.jpg',
            'embroidered-senator-occasion-kaftan' => '/images/catalogue/senator-kaftan-emerald.jpg',
            'royal-kaduna-3-piece-agbada-ensemble' => '/images/catalogue/agbada-royal-ivory.jpg',
            'monochrome-obsidian-double-breasted-suit' => '/images/catalogue/senator-kaftan-emerald.jpg',
        ];

        foreach ($slugImageMap as $slug => $imagePath) {
            DB::table('products')
                ->where('slug', $slug)
                ->where(function ($query) {
                    $query->whereNull('primary_image')
                        ->orWhere('primary_image', 'like', '%unsplash.com%');
                })
                ->update(['primary_image' => $imagePath]);
        }
    }

    public function down(): void
    {
        // Keep cohesive local assets on rollback
    }
};
