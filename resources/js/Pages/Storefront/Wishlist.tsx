import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { formatNaira } from "@/lib/utils";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";

interface Product {
  id: number;
  name: string;
  slug: string;
  division: string;
  base_price: string;
  primary_image: string;
  category?: { name: string };
}

interface WishlistProps {
  suggestedProducts: Product[];
}

export default function Wishlist({ suggestedProducts }: WishlistProps) {
  return (
    <StorefrontLayout>
      <Head title="Wishlist — Glows Collections" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6 fill-rose-500" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
            Saved Pieces & Wishlist
          </h1>
          <p className="text-xs text-gray-500">
            Keep track of silhouettes, fabrics, and royal millinery you love.
          </p>
        </div>

        {/* Curated Recommendations */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-serif text-lg font-semibold text-brand-charcoal">
              Curated Recommendations For You
            </h3>
            <Link
              href="/shop"
              className="text-xs uppercase font-semibold text-brand-emerald-700 hover:underline"
            >
              Explore Full Atelier &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {suggestedProducts.map((product) => (
              <Card
                key={product.id}
                className="group border border-gray-100 hover:border-brand-gold/40 transition-all overflow-hidden shadow-sm hover:shadow-lg"
              >
                <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
                  <img
                    src={product.primary_image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
                    <Button
                      asChild
                      variant="gold"
                      size="sm"
                      className="w-full uppercase text-[11px] font-semibold"
                    >
                      <Link href={`/shop/products/${product.slug}`}>
                        <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                        Select Options
                      </Link>
                    </Button>
                  </div>
                </div>

                <CardContent className="p-4 space-y-1">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400">
                    {product.category?.name || product.division}
                  </div>
                  <h4 className="font-serif text-sm font-medium text-brand-charcoal line-clamp-1">
                    <Link href={`/shop/products/${product.slug}`}>
                      {product.name}
                    </Link>
                  </h4>
                  <div className="text-sm font-bold text-brand-charcoal pt-1">
                    {formatNaira(product.base_price)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
