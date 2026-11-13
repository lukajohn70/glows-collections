import React, { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import { useNotification } from "@/Contexts/NotificationContext";
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  PhoneCall,
  MessageCircle,
  Check,
  AlertCircle,
  Scissors,
  ArrowLeft,
} from "lucide-react";

interface Variant {
  id: number;
  sku: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  stock_quantity: string;
  low_stock_threshold: string;
  price_override: string | null;
  effective_price: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  division: string;
  product_type: string;
  description: string;
  base_price: string;
  sale_price: string | null;
  primary_image: string;
  materials: string | null;
  fit: string | null;
  care_instructions: string | null;
  category?: { id: number; name: string; slug: string };
  active_variants: Variant[];
}

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
  const { flash } = usePage<PageProps>().props;
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { notify } = useNotification();
  const isSaved = isInWishlist(product.id);
  const isFabric = product.division === "fabrics";

  const variants = product.active_variants || [];
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    variants.length > 0 ? variants[0] : null
  );

  // For fabrics: default 1.00m (steps of 0.5 or 0.25m). For clothing: default 1 unit
  const [quantity, setQuantity] = useState<number>(isFabric ? 1.0 : 1);
  const [addingToCart, setAddingToCart] = useState(false);

  const availableStock = selectedVariant ? parseFloat(selectedVariant.stock_quantity) : 0;
  const isOutOfStock = availableStock <= 0;
  const isLowStock = selectedVariant ? availableStock <= parseFloat(selectedVariant.low_stock_threshold) : false;

  const currentPrice = selectedVariant?.price_override
    ? parseFloat(selectedVariant.price_override)
    : product.sale_price
    ? parseFloat(product.sale_price)
    : parseFloat(product.base_price);

  const totalPrice = currentPrice * quantity;

  const handleAddToCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant || isOutOfStock) return;

    setAddingToCart(true);
    router.post(
      "/cart",
      {
        variant_id: selectedVariant.id,
        quantity: quantity,
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          notify({
            type: "cart",
            title: "Added to Shopping Bag",
            message: `${quantity}${isFabric ? "m of " : "x "}${product.name} (${selectedVariant?.size || "Standard"}) has been added.`,
            image: product.primary_image,
            actionLabel: "View Bag & Checkout",
            actionHref: "/cart",
            duration: 5000,
          });
        },
        onFinish: () => setAddingToCart(false),
      }
    );
  };

  const whatsappInquiryUrl = `https://wa.me/2348078043667?text=${encodeURIComponent(
    `Hello Glows Collections Atelier (Kaduna)! 🌟\n\nI would like to order this piece:\n• Product: ${product.name}\n• SKU: ${selectedVariant?.sku || product.sku}\n• Selection: ${selectedVariant?.size || "Standard"}${selectedVariant?.color ? ` / ${selectedVariant.color}` : ""}\n• Quantity: ${quantity} ${isFabric ? "metre(s)" : "piece(s)"}\n• Total: ₦${totalPrice.toLocaleString()}\n\nPage Link: ${typeof window !== "undefined" ? window.location.href : ""}\n\nPlease confirm availability and share bespoke delivery/payment details.`
  )}`;

  return (
    <StorefrontLayout>
      <Head title={`${product.name} — Glows Collections`} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumbs */}
        <nav className="flex items-center space-x-2 text-xs text-gray-500 mb-8">
          <Link href="/" className="hover:text-brand-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-brand-emerald-700">Shop</Link>
          <span>/</span>
          <span className="capitalize">{product.division}</span>
          <span>/</span>
          <span className="text-brand-charcoal font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        {flash?.success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{flash.success}</span>
            </div>
            <Link href="/cart" className="font-semibold underline ml-4">
              View Shopping Bag &rarr;
            </Link>
          </div>
        )}

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Product Images */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 border border-brand-gold/20 shadow-md">
              <img
                src={product.primary_image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right: Product Actions & Variant Matrix */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="uppercase text-[10px] tracking-wider">
                  {product.category?.name || product.division}
                </Badge>
                {isFabric && (
                  <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                    <Scissors className="w-3 h-3 mr-1" /> Decimal Metre Precision
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-serif text-brand-charcoal font-medium leading-tight">
                {product.name}
              </h1>

              <p className="text-xs text-gray-400 font-mono">
                SKU: {selectedVariant?.sku || product.sku}
              </p>

              <div className="flex items-baseline space-x-3 pt-2">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-brand-emerald-800">
                  {formatNaira(currentPrice)}
                </span>
                {isFabric && (
                  <span className="text-xs text-gray-500 font-normal">
                    per running metre
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Variant Options Selection */}
            {variants.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-charcoal">
                  Select {isFabric ? "Fabric Cut / Bolt" : "Size & Colour"}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {variants.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`p-3 text-left rounded-lg border text-xs transition ${
                          isSelected
                            ? "border-brand-emerald-500 bg-brand-emerald-50/50 ring-1 ring-brand-emerald-500"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="font-semibold text-brand-charcoal">
                          {v.size || "Standard"}
                        </div>
                        {v.color && (
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            {v.color}
                          </div>
                        )}
                        <div className="text-[10px] text-gray-400 mt-1">
                          {parseFloat(v.stock_quantity) > 0 ? (
                            <span className="text-emerald-700">
                              {parseFloat(v.stock_quantity)} {isFabric ? "m" : "left"}
                            </span>
                          ) : (
                            <span className="text-rose-600">Out of Stock</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock Indicator */}
            <div className="flex items-center space-x-2 text-xs">
              {isOutOfStock ? (
                <div className="flex items-center text-rose-600 font-medium">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  <span>Currently out of stock. Contact us for bespoke preorder.</span>
                </div>
              ) : isLowStock ? (
                <div className="flex items-center text-amber-700 font-medium">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  <span>Only {availableStock} {isFabric ? "metres" : "pieces"} left in inventory!</span>
                </div>
              ) : (
                <div className="flex items-center text-emerald-700">
                  <Check className="w-4 h-4 mr-1.5" />
                  <span>{availableStock} {isFabric ? "metres" : "units"} available in inventory</span>
                </div>
              )}
            </div>

            {/* Quantity Selector & Add to Cart Form */}
            <form onSubmit={handleAddToCart} className="space-y-4 pt-2">
              <div className="flex items-center space-x-4">
                <div className="w-36">
                  <label className="block text-[10px] uppercase font-semibold text-gray-500 mb-1">
                    {isFabric ? "Length in Metres" : "Quantity"}
                  </label>
                  <input
                    type="number"
                    step={isFabric ? "0.25" : "1"}
                    min={isFabric ? "0.5" : "1"}
                    max={availableStock}
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || (isFabric ? 0.5 : 1))}
                    disabled={isOutOfStock}
                    className="w-full text-sm font-semibold rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <div className="flex-1 pt-5">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider">Subtotal</div>
                  <div className="text-lg font-bold text-brand-charcoal">
                    {formatNaira(totalPrice)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={isOutOfStock || addingToCart}
                  variant="gold"
                  size="lg"
                  className="w-full uppercase text-xs tracking-wider font-semibold shadow-md"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  {addingToCart ? "Adding..." : "Add To Bag"}
                </Button>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 px-6 py-3 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs uppercase font-semibold tracking-wider transition shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              {/* Save to Wishlist Interactive Button */}
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    division: product.division,
                    base_price: currentPrice,
                    primary_image: product.primary_image,
                    category: product.category,
                  })
                }
                className={`w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg border text-xs font-semibold uppercase tracking-wider transition shadow-sm ${
                  isSaved
                    ? "bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100"
                    : "bg-white border-gray-200 text-brand-charcoal hover:bg-gray-50 hover:border-gray-300"
                }`}
              >
                <Heart
                  className={`w-4 h-4 transition-transform active:scale-125 ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-gray-400"
                  }`}
                />
                <span>{isSaved ? "Saved in Your Wishlist" : "Save to Wishlist"}</span>
              </button>
            </form>

            {/* Reassurance Guarantee Badges */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100 text-xs text-gray-600">
              <div className="flex items-center space-x-2">
                <Truck className="w-4 h-4 text-brand-gold" />
                <span>Nationwide Nigerian Delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-brand-gold" />
                <span>Paystack & Bank Transfer Verified</span>
              </div>
            </div>

            {/* Product Specifications & Care Accordion */}
            <div className="space-y-3 pt-4 border-t border-gray-100 text-xs">
              {product.materials && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Materials & Composition:</span>{" "}
                  <span className="text-gray-600">{product.materials}</span>
                </div>
              )}
              {product.fit && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Fit & Sizing:</span>{" "}
                  <span className="text-gray-600">{product.fit}</span>
                </div>
              )}
              {product.care_instructions && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Care Instructions:</span>{" "}
                  <span className="text-gray-600">{product.care_instructions}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
