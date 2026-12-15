import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { Card, CardContent } from "@/Components/ui/card";
import Atelier3DShowcase from "@/Components/Storefront/Atelier3DShowcase";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import {
  ArrowRight,
  Sparkles,
  Scissors,
  Crown,
  Heart,
  ShoppingBag,
  Star,
  CheckCircle2,
} from "lucide-react";

interface ProductCardProps {
  id: number;
  name: string;
  slug?: string;
  category: string;
  division: string;
  price: number;
  salePrice?: number | null;
  image: string;
  tag?: string;
  isFabric?: boolean;
}

interface CollectionItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  banner_image: string | null;
  products_count?: number;
}

interface ProductItem {
  id: number;
  name: string;
  slug: string;
  division: string;
  product_type?: string;
  base_price: string | number;
  sale_price?: string | number | null;
  primary_image?: string;
  category?: { id?: number; name: string; slug?: string };
}

interface WelcomeProps {
  featuredProducts?: ProductItem[];
  collections?: CollectionItem[];
  categories?: any[];
}

const mockFeaturedProducts: ProductCardProps[] = [
  {
    id: 1,
    name: "Embroidered Senator Occasion Kaftan",
    category: "Traditional Wear",
    division: "Men's Fashion",
    price: 65000,
    image: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=800&q=80",
    tag: "Best Seller",
  },
  {
    id: 2,
    name: "Golden Champagne Pleated Midi Skirt",
    category: "Pleated Skirts",
    division: "Women's Fashion",
    price: 38500,
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80",
    tag: "Popular",
  },
  {
    id: 3,
    name: "Handcrafted Emerald Royal Auto-Gele",
    category: "Headwear",
    division: "Women's Fashion",
    price: 45000,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    tag: "Exclusive",
  },
  {
    id: 4,
    name: "Pure Italian Raw Silk Brocade (Per Metre)",
    category: "Fabrics & Textiles",
    division: "Fabrics",
    price: 18000,
    image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=800&q=80",
    isFabric: true,
    tag: "Fabric by Metre",
  },
  {
    id: 5,
    name: "Sculpted Rose Crown Fascinator",
    category: "Fascinator Caps",
    division: "Women's Fashion",
    price: 32000,
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    tag: "New Arrival",
  },
  {
    id: 6,
    name: "Monochrome Tailored Double-Breasted Suit",
    category: "Suits & Tailoring",
    division: "Men's Fashion",
    price: 120000,
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    tag: "Luxury RTW",
  },
];

export default function Welcome({
  featuredProducts = [],
  collections = [],
  categories = [],
}: WelcomeProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();

  const displayProducts: ProductCardProps[] =
    featuredProducts && featuredProducts.length > 0
      ? featuredProducts.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          category: p.category?.name || "Exclusive Atelier",
          division: p.division,
          price: Number(p.sale_price || p.base_price),
          image:
            p.primary_image ||
            "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",
          tag: p.product_type || "Signature",
          isFabric: p.division === "fabrics",
        }))
      : mockFeaturedProducts.map((p) => ({ ...p, slug: String(p.id) }));
  return (
    <StorefrontLayout>
      <Head title="Glows Collections — Timeless Elegance, Beautifully Crafted" />

      {/* Hero Section */}
      <section className="relative bg-brand-charcoal text-white overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 bg-white/10 px-4 py-1.5 rounded-full border border-brand-gold/30 backdrop-blur-sm">
                <Crown className="w-4 h-4 text-brand-gold" />
                <span className="text-xs tracking-widest uppercase font-medium text-brand-gold-300">
                  New Season Collection 2026
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-normal tracking-tight leading-none">
                Timeless Elegance, <br />
                <span className="italic font-light text-brand-gold-300">
                  Beautifully Crafted.
                </span>
              </h1>

              <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
                Discover Nigeria’s finest bespoke ready-to-wear silhouettes,
                architectural auto-gele caps, handcrafted fascinators, and
                luxurious fabrics sold with precision.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Button
                  asChild
                  variant="gold"
                  size="lg"
                  className="w-full sm:w-auto uppercase tracking-wider text-xs"
                >
                  <Link href="/shop">
                    <span>Explore Store</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-brand-charcoal uppercase tracking-wider text-xs"
                >
                  <Link href="/shop?division=ready-to-wear">
                    Ready-to-Wear
                  </Link>
                </Button>

                <a
                  href="#atelier-3d-runway"
                  className="text-xs uppercase tracking-wider text-brand-gold-300 hover:text-white transition-colors inline-flex items-center gap-1.5 py-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Preview 3D Runway</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-8 border-t border-white/15 grid grid-cols-3 gap-4 text-center lg:text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-serif text-brand-gold font-bold tabular-nums">
                    100%
                  </p>
                  <p className="text-[11px] text-gray-300 uppercase tracking-wider">
                    Authentic Fabrics
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-serif text-brand-gold font-bold tabular-nums">
                    36
                  </p>
                  <p className="text-[11px] text-gray-300 uppercase tracking-wider">
                    States Delivery
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-serif text-brand-gold font-bold">
                    Bespoke
                  </p>
                  <p className="text-[11px] text-gray-300 uppercase tracking-wider">
                    Assisted Invoices
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Collage */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Emerald card backdrop */}
                <div className="absolute -inset-4 bg-brand-emerald-500/20 rounded-2xl transform rotate-2 blur-sm" />
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-brand-gold/40">
                  <img
                    src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80"
                    alt="Glows Collections Luxury Editorial"
                    width={1000}
                    height={1200}
                    fetchPriority="high"
                    loading="eager"
                    decoding="sync"
                    onError={(e) => {
                      e.currentTarget.src = "/images/icon-sm.png";
                    }}
                    className="w-full h-[460px] object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-widest text-brand-gold-300 font-semibold">
                        Editorial Feature
                      </span>
                      <h2 className="text-xl font-serif text-white font-medium">
                        The Heritage & Modernity Capsule
                      </h2>
                      <p className="text-xs text-gray-300">
                        Bridging African royalty with contemporary luxury tailoring.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Scroll Atelier Runway Showcase */}
      <Atelier3DShowcase products={displayProducts} />

      {/* Product Divisions Grid */}
      <section className="py-16 bg-brand-cream/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-brand-emerald-600 font-semibold">
              Curated Department
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-brand-charcoal mt-2">
              Explore Our Signature Divisions
            </h2>
            <div className="w-16 h-0.5 bg-brand-gold mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Division 1: Men's */}
            <Link
              href="/shop?division=men"
              className="group relative h-96 rounded-xl overflow-hidden shadow-md"
            >
              <img
                src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"
                alt="Men's Fashion"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-[250ms] ease-ease-out-expo group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                <span className="text-xs text-brand-gold-300 uppercase tracking-widest font-semibold">
                  Tailored & Traditional
                </span>
                <h3 className="text-2xl font-serif text-white mt-1">
                  Men's Fashion
                </h3>
                <span className="text-xs text-white/80 mt-2 flex items-center group-hover:text-brand-gold transition">
                  Shop Senator Suits & Shirts <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </Link>

            {/* Division 2: Women's & Ready-to-Wear */}
            <Link
              href="/shop?division=women"
              className="group relative h-96 rounded-xl overflow-hidden shadow-md"
            >
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"
                alt="Women's Fashion"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-[250ms] ease-ease-out-expo group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                <span className="text-xs text-brand-gold-300 uppercase tracking-widest font-semibold">
                  Occasion & Ready-to-Wear
                </span>
                <h3 className="text-2xl font-serif text-white mt-1">
                  Women's Fashion
                </h3>
                <span className="text-xs text-white/80 mt-2 flex items-center group-hover:text-brand-gold transition">
                  Shop Dresses & Outfits <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </Link>

            {/* Division 3: Pleated Skirts & Fabrics */}
            <Link
              href="/shop?category=pleated-skirts"
              className="group relative h-96 rounded-xl overflow-hidden shadow-md"
            >
              <img
                src="https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80"
                alt="Pleated Skirts & Fabrics"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                <span className="text-xs text-brand-gold-300 uppercase tracking-widest font-semibold">
                  Precision Lengths & Pleats
                </span>
                <h3 className="text-2xl font-serif text-white mt-1">
                  Pleated Skirts & Fabrics
                </h3>
                <span className="text-xs text-white/80 mt-2 flex items-center group-hover:text-brand-gold transition">
                  Shop Pleats & Raw Silks <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </Link>

            {/* Division 4: Headwear (Fascinators & Auto-Gele) */}
            <Link
              href="/shop?category=headwear"
              className="group relative h-96 rounded-xl overflow-hidden shadow-md"
            >
              <img
                src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80"
                alt="Fascinators & Auto-Gele"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6">
                <span className="text-xs text-brand-gold-300 uppercase tracking-widest font-semibold">
                  Handcrafted Millinery
                </span>
                <h3 className="text-2xl font-serif text-white mt-1">
                  Fascinators & Auto-Gele
                </h3>
                <span className="text-xs text-white/80 mt-2 flex items-center group-hover:text-brand-gold transition">
                  Shop Headwear Accents <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Curated Seasonal Drops & Atelier Collections */}
      {collections && collections.length > 0 && (
        <section className="py-16 bg-[#FAF8F5] border-y border-brand-gold/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-brand-emerald-700 font-semibold flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 text-brand-gold" />
                  Atelier Drops
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif text-brand-charcoal mt-1">
                  Seasonal Curated Collections
                </h2>
              </div>
              <Link
                href="/shop"
                className="mt-3 md:mt-0 text-xs uppercase font-semibold tracking-wider text-brand-emerald-800 hover:text-brand-gold transition flex items-center"
              >
                Browse All Drops <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  href={`/shop?collection=${col.slug}`}
                  className="group relative h-80 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-200 border border-brand-gold/30"
                >
                  {col.banner_image ? (
                    <img
                      src={col.banner_image}
                      alt={col.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-[250ms] ease-ease-out-expo group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand-emerald-950 via-brand-charcoal to-brand-emerald-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6 flex flex-col justify-end">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-brand-gold bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded w-max border border-brand-gold/30 mb-2">
                      Limited Capsule
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white group-hover:text-brand-gold-300 transition-colors">
                      {col.name}
                    </h3>
                    {col.description && (
                      <p className="text-xs text-gray-300 line-clamp-2 mt-1 font-light">
                        {col.description}
                      </p>
                    )}
                    <span className="text-xs text-white/90 font-semibold mt-3 inline-flex items-center group-hover:text-brand-gold transition-colors tabular-nums">
                      Explore Capsule ({(col.products_count ?? 0).toLocaleString()}{" "}
                      {(col.products_count ?? 0) === 1 ? "piece" : "pieces"}) <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Showcase */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-brand-emerald-600 font-semibold">
                Signature Pieces
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif text-brand-charcoal mt-1">
                Featured Collections
              </h2>
            </div>
            <Link
              href="/shop"
              className="mt-4 md:mt-0 text-xs uppercase font-semibold tracking-wider text-brand-emerald-700 hover:text-brand-gold transition flex items-center"
            >
              View Full Catalogue <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayProducts.map((product) => (
              <Card
                key={product.id}
                className="gc-featured-card group border border-gray-100 hover:border-brand-gold/40 transition-[border-color,box-shadow] duration-200 overflow-hidden shadow-sm hover:shadow-xl"
              >
                <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = "/images/icon-sm.png";
                    }}
                    className="w-full h-full object-cover transition-transform duration-[250ms] ease-ease-out-expo group-hover:scale-105"
                  />
                  {product.tag && (
                    <Badge
                      variant="secondary"
                      className="absolute top-3 left-3 bg-white/95 text-brand-charcoal font-medium text-[10px] tracking-wider uppercase border border-brand-gold/30 shadow-sm whitespace-nowrap"
                    >
                      {product.tag}
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist({
                        id: product.id,
                        name: product.name,
                        slug: product.slug || String(product.id),
                        division: product.division,
                        base_price: product.price,
                        primary_image: product.image,
                        category: { name: product.category },
                      });
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-gray-600 hover:text-rose-500 transition-[transform,color] duration-150 ease-ease-out-expo shadow hover:scale-110 active:scale-[0.95] z-10"
                    aria-label={isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    title={isInWishlist(product.id) ? "Saved in Wishlist" : "Save to Wishlist"}
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isInWishlist(product.id)
                          ? "fill-rose-500 text-rose-500"
                          : "text-gray-500"
                      }`}
                    />
                  </button>

                  {/* Quick Action Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-200 flex justify-center">
                    <Button
                      variant="gold"
                      size="sm"
                      className="w-full uppercase text-[11px] tracking-wider font-semibold shadow-lg"
                      asChild
                    >
                      <Link href={`/shop/products/${product.slug || product.id}`}>
                        <ShoppingBag className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                        Select Options
                      </Link>
                    </Button>
                  </div>
                </div>

                <CardContent className="p-5 space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-gray-500 uppercase tracking-wider min-w-0">
                    <span className="truncate">{product.division}</span>
                    <span className="truncate">{product.category}</span>
                  </div>
                  <h3 className="font-serif text-lg font-medium text-brand-charcoal group-hover:text-brand-emerald-700 transition-colors line-clamp-2 break-words">
                    <Link href={`/shop/products/${product.slug || product.id}`}>
                      {product.name}
                    </Link>
                  </h3>
                  <div className="flex items-baseline space-x-2 pt-1">
                    <span className="text-base font-semibold text-brand-charcoal tabular-nums">
                      {formatNaira(product.price)}
                    </span>
                    {product.isFabric && (
                      <span className="text-xs text-gray-500 font-normal">
                        / metre
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-20 bg-brand-emerald-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs uppercase tracking-[0.25em] text-brand-gold-300 font-semibold">
                The Heritage
              </span>
              <h2 className="text-3xl sm:text-5xl font-serif font-light leading-tight">
                Crafting Elegance for the Discriminating Individual
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed font-light">
                At Glows Collections, we believe true fashion transcends passing trends.
                Every seam, every pleat, and every fascinator accent is executed with
                meticulous attention to craftsmanship.
              </p>
              <p className="text-gray-300 text-sm leading-relaxed font-light">
                Whether you order directly online with instant Paystack checkout,
                submit verified bank transfer details, or collaborate with our
                stylists via assisted WhatsApp invoices, your experience is designed
                to be seamless and dependable.
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-brand-gold shrink-0" />
                  <span className="text-xs uppercase tracking-wider font-medium">
                    Custom Sizing Available
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-brand-gold shrink-0" />
                  <span className="text-xs uppercase tracking-wider font-medium">
                    Decimal Metre Cuts
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=600&q=80"
                alt="Fabric Tailoring"
                loading="lazy"
                decoding="async"
                className="rounded-xl shadow-lg border border-brand-gold/30 object-cover h-64 w-full"
              />
              <img
                src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80"
                alt="Ready to Wear Collection"
                loading="lazy"
                decoding="async"
                className="rounded-xl shadow-lg border border-brand-gold/30 object-cover h-64 w-full mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Reviews */}
      <section className="py-20 bg-brand-cream/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-brand-emerald-600 font-semibold">
              Client Praises
            </span>
            <h2 className="text-3xl font-serif text-brand-charcoal mt-2">
              Words From Our Clients
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-sm p-6 space-y-4">
              <div className="flex text-brand-gold space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-brand-gold" />
                ))}
              </div>
              <p className="text-xs text-gray-600 italic leading-relaxed">
                “My fascinator arrived in Abuja perfectly packaged and ready for the wedding.
                The emerald and gold detailing matched my lace ensemble flawlessly!”
              </p>
              <div>
                <h5 className="font-semibold text-xs text-brand-charcoal">
                  Mrs. Folashade A.
                </h5>
                <span className="text-[10px] text-gray-400">Abuja, FCT</span>
              </div>
            </Card>

            <Card className="bg-white border-none shadow-sm p-6 space-y-4">
              <div className="flex text-brand-gold space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-brand-gold" />
                ))}
              </div>
              <p className="text-xs text-gray-600 italic leading-relaxed">
                “Ordering 3.5 metres of Italian brocade was so easy. The invoice was generated
                instantly, and my bank transfer was verified within minutes. Top tier service.”
              </p>
              <div>
                <h5 className="font-semibold text-xs text-brand-charcoal">
                  Engr. Babatunde O.
                </h5>
                <span className="text-[10px] text-gray-400">Lekki, Lagos</span>
              </div>
            </Card>

            <Card className="bg-white border-none shadow-sm p-6 space-y-4">
              <div className="flex text-brand-gold space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-brand-gold" />
                ))}
              </div>
              <p className="text-xs text-gray-600 italic leading-relaxed">
                “The pleated skirt holds its shape beautifully even after washing. The waistband
                is comfortable and the drape is luxury at its finest.”
              </p>
              <div>
                <h5 className="font-semibold text-xs text-brand-charcoal">
                  Dr. Chidinma N.
                </h5>
                <span className="text-[10px] text-gray-400">Port Harcourt, Rivers</span>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
