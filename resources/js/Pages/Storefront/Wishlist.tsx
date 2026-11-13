import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import { Heart, ShoppingBag, ArrowRight, Trash2, Sparkles } from "lucide-react";

interface Product {
  id: number;
  name: string;
  slug: string;
  division: string;
  base_price: string | number;
  primary_image: string;
  category?: { name: string };
}

interface WishlistProps {
  suggestedProducts: Product[];
}

export default function Wishlist({ suggestedProducts }: WishlistProps) {
  const { wishlist, wishlistCount, removeFromWishlist, clearWishlist } = useWishlist();

  return (
    <StorefrontLayout>
      <Head title="Wishlist & Saved Pieces — Glows Collections" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Page Heading */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <Heart className="w-6 h-6 fill-rose-500" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
            Saved Pieces & Wishlist
          </h1>
          <p className="text-xs text-gray-500">
            Keep track of silhouettes, fabrics, pleated skirts, and royal millinery you love.
          </p>
        </div>

        {/* Saved Items Section */}
        {wishlistCount > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-brand-charcoal">
                  Your Saved Items ({wishlistCount})
                </h2>
                <p className="text-xs text-gray-500">
                  Ready to order? Click Select Options to choose size, fabric length, and add to bag.
                </p>
              </div>
              <button
                type="button"
                onClick={clearWishlist}
                className="text-xs text-gray-400 hover:text-rose-600 font-semibold flex items-center transition"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Clear Wishlist
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map((item) => (
                <Card
                  key={item.id}
                  className="group border border-gray-100 hover:border-brand-gold/50 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg relative flex flex-col justify-between"
                >
                  <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
                    <img
                      src={
                        item.primary_image ||
                        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-gray-400 hover:text-rose-600 transition shadow hover:scale-110 active:scale-95 z-10"
                      title="Remove from wishlist"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Quick Action Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
                      <Button
                        asChild
                        variant="gold"
                        size="sm"
                        className="w-full uppercase text-[11px] font-semibold"
                      >
                        <Link href={`/shop/products/${item.slug}`}>
                          <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                          Select Options
                        </Link>
                      </Button>
                    </div>
                  </div>

                  <CardContent className="p-4 space-y-1">
                    <div className="text-[10px] uppercase tracking-wider text-gray-400">
                      {item.category?.name || item.division || "Ready-to-Wear"}
                    </div>
                    <h3 className="font-serif text-sm font-medium text-brand-charcoal line-clamp-1 group-hover:text-brand-emerald-700 transition">
                      <Link href={`/shop/products/${item.slug}`}>{item.name}</Link>
                    </h3>
                    {item.base_price && (
                      <div className="text-sm font-bold text-brand-charcoal pt-1">
                        {formatNaira(item.base_price)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 p-8 max-w-lg mx-auto space-y-3">
            <Sparkles className="w-10 h-10 text-brand-gold mx-auto opacity-80" />
            <h3 className="text-lg font-serif font-bold text-brand-charcoal">
              Your Wishlist is Empty
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Browse our atelier and click the heart icon on any pleated skirt, luxury fabric, or auto-gele to save it here for later.
            </p>
            <Button asChild variant="gold" size="sm" className="mt-2 uppercase text-xs">
              <Link href="/shop">
                <span>Explore Atelier Collection</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </Button>
          </div>
        )}

        {/* Curated Recommendations */}
        {suggestedProducts && suggestedProducts.length > 0 && (
          <div className="space-y-6 pt-6 border-t border-gray-200">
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
        )}
      </div>
    </StorefrontLayout>
  );
}
