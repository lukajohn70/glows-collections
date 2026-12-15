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
  Ruler,
  X,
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

interface MeasurementProfile {
  [key: string]: any;
  id?: number;
  profile_name?: string;
  gender?: string;
  unit?: string;
  bust_chest?: string | number | null;
  waist?: string | number | null;
  hips?: string | number | null;
  shoulder_width?: string | number | null;
  sleeve_length?: string | number | null;
  neck?: string | number | null;
  arm_hole_bicep?: string | number | null;
  shirt_kaftan_length?: string | number | null;
  trouser_length?: string | number | null;
  thigh_circumference?: string | number | null;
  crotch_rise?: string | number | null;
  agbada_span?: string | number | null;
  head_circumference?: string | number | null;
  additional_notes?: string | null;
  is_default?: boolean;
}

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
  savedMeasurements?: MeasurementProfile[];
}

export default function ProductDetail({ product, relatedProducts, savedMeasurements = [] }: ProductDetailProps) {
  const { flash } = usePage<PageProps>().props;
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { notify } = useNotification();
  const isSaved = isInWishlist(product.id);
  const isFabric = product.division === "fabrics";

  const defaultProfile = savedMeasurements.find((p) => p.is_default) || (savedMeasurements.length > 0 ? savedMeasurements[0] : null);
  const [tailoringMode, setTailoringMode] = useState<"standard" | "bespoke">("standard");
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(defaultProfile?.id || null);
  const [customBespokeData, setCustomBespokeData] = useState<MeasurementProfile | null>(defaultProfile || null);
  const [showCustomModal, setShowCustomModal] = useState(false);

  // Ad-hoc measurement modal form
  const [adHocForm, setAdHocForm] = useState({
    profile_name: "Ad-hoc Custom Fitting",
    unit: "inches",
    bust_chest: "",
    waist: "",
    hips: "",
    shoulder_width: "",
    sleeve_length: "",
    neck: "",
    arm_hole_bicep: "",
    shirt_kaftan_length: "",
    trouser_length: "",
    thigh_circumference: "",
    crotch_rise: "",
    agbada_span: "",
    head_circumference: "",
    additional_notes: "",
  });

  const formatBespokeSummary = (data: MeasurementProfile | null) => {
    if (!data) return "No measurements specified";
    const u = data.unit === "cm" ? "cm" : "in";
    const parts: string[] = [];
    if (data.bust_chest) parts.push(`Chest/Bust: ${data.bust_chest}${u}`);
    if (data.shoulder_width) parts.push(`Shoulder: ${data.shoulder_width}${u}`);
    if (data.sleeve_length) parts.push(`Sleeve: ${data.sleeve_length}${u}`);
    if (data.shirt_kaftan_length) parts.push(`Length: ${data.shirt_kaftan_length}${u}`);
    if (data.waist) parts.push(`Waist: ${data.waist}${u}`);
    if (data.hips) parts.push(`Hips: ${data.hips}${u}`);
    if (data.trouser_length) parts.push(`Trouser: ${data.trouser_length}${u}`);
    if (data.agbada_span) parts.push(`Agbada Span: ${data.agbada_span}${u}`);
    if (data.head_circumference) parts.push(`Head: ${data.head_circumference}${u}`);
    if (data.additional_notes) parts.push(`Notes: ${data.additional_notes}`);
    return parts.length > 0 ? parts.join(" | ") : "Custom sizing specified";
  };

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

    if (tailoringMode === "bespoke" && !customBespokeData) {
      setShowCustomModal(true);
      return;
    }

    setAddingToCart(true);
    router.post(
      "/cart",
      {
        variant_id: selectedVariant.id,
        quantity: quantity,
        custom_measurements: tailoringMode === "bespoke" ? (customBespokeData as any) : null,
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          notify({
            type: "cart",
            title: "Added to Shopping Bag",
            message: `${quantity}${isFabric ? "m of " : "x "}${product.name} (${tailoringMode === "bespoke" ? "Bespoke Made-to-Measure" : selectedVariant?.size || "Standard"}) has been added.`,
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

  const bespokeSummaryForWhatsapp = tailoringMode === "bespoke" && customBespokeData
    ? `\n• Tailoring: Bespoke Made-to-Measure (${formatBespokeSummary(customBespokeData)})`
    : "";

  const whatsappInquiryUrl = `https://wa.me/2348078043667?text=${encodeURIComponent(
    `Hello Glows Collections Atelier (Kaduna)! 🌟\n\nI would like to order this piece:\n• Product: ${product.name}\n• SKU: ${selectedVariant?.sku || product.sku}\n• Selection: ${selectedVariant?.size || "Standard"}${selectedVariant?.color ? ` / ${selectedVariant.color}` : ""}${bespokeSummaryForWhatsapp}\n• Quantity: ${quantity} ${isFabric ? "metre(s)" : "piece(s)"}\n• Total: ₦${totalPrice.toLocaleString()}\n\nPage Link: ${typeof window !== "undefined" ? window.location.href : ""}\n\nPlease confirm availability and share bespoke delivery/payment details.`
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
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 border border-brand-gold/20 shadow-md">
              <img
                src={product.primary_image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80"}
                alt={product.name}
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                onError={(e) => {
                  e.currentTarget.src = "/images/icon-sm.png";
                }}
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

            {/* Fitting & Bespoke Made-to-Measure Selector */}
            {!isFabric && (
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-brand-charcoal flex items-center">
                    <Scissors className="w-3.5 h-3.5 text-brand-gold mr-1.5" />
                    Fitting & Tailoring Style
                  </label>
                  <span className="text-[11px] text-brand-emerald-700 font-medium">
                    {tailoringMode === "bespoke" ? "Couture Made-to-Measure" : "Standard RTW Size"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTailoringMode("standard")}
                    className={`p-3 text-left rounded-lg border text-xs transition ${
                      tailoringMode === "standard"
                        ? "border-brand-emerald-600 bg-brand-emerald-50/50 ring-1 ring-brand-emerald-600 font-semibold text-brand-charcoal"
                        : "border-gray-200 hover:border-gray-300 bg-white text-gray-600"
                    }`}
                  >
                    <div className="font-semibold text-brand-charcoal">
                      Standard RTW Size
                    </div>
                    <div className="text-[10px] text-gray-400 font-normal mt-0.5">
                      Ready-to-Wear piece
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTailoringMode("bespoke");
                      if (!customBespokeData && savedMeasurements.length > 0) {
                        setCustomBespokeData(defaultProfile);
                      }
                    }}
                    className={`p-3 text-left rounded-lg border text-xs transition ${
                      tailoringMode === "bespoke"
                        ? "border-brand-emerald-600 bg-brand-emerald-50/50 ring-1 ring-brand-emerald-600 font-semibold text-brand-charcoal"
                        : "border-gray-200 hover:border-gray-300 bg-white text-gray-600"
                    }`}
                  >
                    <div className="font-semibold text-brand-emerald-900 flex items-center">
                      <span>Bespoke Tailoring</span>
                      <span className="ml-1 text-[9px] bg-brand-gold/20 text-brand-gold-900 px-1 py-0.5 rounded font-bold">
                        Custom
                      </span>
                    </div>
                    <div className="text-[10px] text-brand-gold-700 font-normal mt-0.5">
                      Fitted to your measurements
                    </div>
                  </button>
                </div>

                {tailoringMode === "bespoke" && (
                  <div className="bg-[#FAF8F5] border border-brand-gold/30 rounded-xl p-4 space-y-3 gc-panel-reveal">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-brand-charcoal flex items-center">
                        <Ruler className="w-3.5 h-3.5 mr-1.5 text-brand-gold shrink-0" />
                        <span>Tailoring Measurement Profile</span>
                      </div>
                      <Link
                        href="/customer/measurements"
                        className="text-[11px] text-brand-emerald-700 hover:underline font-semibold shrink-0"
                      >
                        Manage Profiles →
                      </Link>
                    </div>

                    {savedMeasurements.length > 0 ? (
                      <div>
                        <select
                          value={selectedProfileId || ""}
                          onChange={(e) => {
                            const id = parseInt(e.target.value);
                            setSelectedProfileId(id || null);
                            if (id) {
                              const prof = savedMeasurements.find((p) => p.id === id);
                              if (prof) setCustomBespokeData(prof);
                            } else {
                              setCustomBespokeData(null);
                            }
                          }}
                          className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500 bg-white"
                        >
                          <option value="">-- Choose a saved measurement profile --</option>
                          {savedMeasurements.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.profile_name} {p.is_default ? "(Default)" : ""} ({p.unit})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-dashed border-gray-300">
                        <p className="mb-2">
                          You haven't saved a measurement profile yet, or you are shopping as a guest.
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowCustomModal(true)}
                          className="text-xs text-brand-emerald-800 font-bold hover:underline"
                        >
                          + Enter measurements now for this piece
                        </button>
                      </div>
                    )}

                    {customBespokeData && (
                      <div className="bg-white p-3 rounded-lg border border-gray-200 text-xs">
                        <div className="flex items-center justify-between text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-1">
                          <span>Applied Measurements:</span>
                          <button
                            type="button"
                            onClick={() => {
                              setAdHocForm({
                                profile_name: customBespokeData.profile_name || "Custom Piece Measurements",
                                unit: (customBespokeData.unit as any) || "inches",
                                bust_chest: customBespokeData.bust_chest ? String(customBespokeData.bust_chest) : "",
                                waist: customBespokeData.waist ? String(customBespokeData.waist) : "",
                                hips: customBespokeData.hips ? String(customBespokeData.hips) : "",
                                shoulder_width: customBespokeData.shoulder_width ? String(customBespokeData.shoulder_width) : "",
                                sleeve_length: customBespokeData.sleeve_length ? String(customBespokeData.sleeve_length) : "",
                                neck: customBespokeData.neck ? String(customBespokeData.neck) : "",
                                arm_hole_bicep: customBespokeData.arm_hole_bicep ? String(customBespokeData.arm_hole_bicep) : "",
                                shirt_kaftan_length: customBespokeData.shirt_kaftan_length ? String(customBespokeData.shirt_kaftan_length) : "",
                                trouser_length: customBespokeData.trouser_length ? String(customBespokeData.trouser_length) : "",
                                thigh_circumference: customBespokeData.thigh_circumference ? String(customBespokeData.thigh_circumference) : "",
                                crotch_rise: customBespokeData.crotch_rise ? String(customBespokeData.crotch_rise) : "",
                                agbada_span: customBespokeData.agbada_span ? String(customBespokeData.agbada_span) : "",
                                head_circumference: customBespokeData.head_circumference ? String(customBespokeData.head_circumference) : "",
                                additional_notes: customBespokeData.additional_notes || "",
                              });
                              setShowCustomModal(true);
                            }}
                            className="text-brand-emerald-700 font-semibold hover:underline"
                          >
                            Customise / Adjust
                          </button>
                        </div>
                        <div className="text-xs font-serif font-bold text-brand-charcoal">
                          {customBespokeData.profile_name || "Custom Piece Measurements"}
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono mt-1">
                          {formatBespokeSummary(customBespokeData)}
                        </div>
                      </div>
                    )}

                    {savedMeasurements.length > 0 && (
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAdHocForm({
                              profile_name: "One-off Bespoke Fit",
                              unit: "inches",
                              bust_chest: "",
                              waist: "",
                              hips: "",
                              shoulder_width: "",
                              sleeve_length: "",
                              neck: "",
                              arm_hole_bicep: "",
                              shirt_kaftan_length: "",
                              trouser_length: "",
                              thigh_circumference: "",
                              crotch_rise: "",
                              agbada_span: "",
                              head_circumference: "",
                              additional_notes: "",
                            });
                            setShowCustomModal(true);
                          }}
                          className="text-[11px] text-brand-emerald-700 hover:underline font-semibold"
                        >
                          + Enter one-off custom measurements
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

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
                  className="flex items-center justify-center space-x-2 px-6 py-3 rounded-md bg-[#15803D] hover:bg-[#166534] text-white text-xs uppercase font-semibold tracking-wider transition-colors active:scale-[0.98] shadow-md"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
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
                className={`w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-[transform,color,background-color,border-color] duration-150 ease-ease-out-expo active:scale-[0.97] shadow-sm ${
                  isSaved
                    ? "bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100"
                    : "bg-white border-gray-200 text-brand-charcoal hover:bg-gray-50 hover:border-gray-300"
                }`}
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-gray-500"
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

      {/* Ad-Hoc / Custom Tailoring Measurements Modal */}
      {showCustomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bespoke-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto overscroll-contain"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 sm:p-8 my-4 sm:my-8 relative border border-gray-100 max-h-[90dvh] overflow-y-auto overscroll-contain gc-panel-reveal">
            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="absolute top-6 right-6 text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6 pr-8">
              <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-700 font-bold mb-1">
                <Scissors className="w-4 h-4 text-brand-gold shrink-0" />
                <span>Bespoke Made-to-Measure</span>
              </div>
              <h2 id="bespoke-modal-title" className="text-xl font-serif font-bold text-brand-charcoal">
                Custom Tailoring Measurements
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter your bespoke body specifications for this piece. Our Kaduna master tailors will cut and finish the garment accordingly.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCustomBespokeData(adHocForm);
                setShowCustomModal(false);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Profile / Tag Name
                  </label>
                  <input
                    type="text"
                    value={adHocForm.profile_name}
                    onChange={(e) => setAdHocForm({ ...adHocForm, profile_name: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    placeholder="e.g. My Custom Fit"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Measurement Unit
                  </label>
                  <select
                    value={adHocForm.unit}
                    onChange={(e) => setAdHocForm({ ...adHocForm, unit: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="inches">Inches (Standard Nigerian Tailoring)</option>
                    <option value="cm">Centimeters (cm)</option>
                  </select>
                </div>
              </div>

              {/* Upper Body */}
              <div className="pt-2 border-t border-gray-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-emerald-800 mb-2">
                  Upper Body ({adHocForm.unit})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500">Chest / Bust</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.bust_chest}
                      onChange={(e) => setAdHocForm({ ...adHocForm, bust_chest: e.target.value })}
                      placeholder="e.g. 42"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Shoulder</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.shoulder_width}
                      onChange={(e) => setAdHocForm({ ...adHocForm, shoulder_width: e.target.value })}
                      placeholder="e.g. 19"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Sleeve</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.sleeve_length}
                      onChange={(e) => setAdHocForm({ ...adHocForm, sleeve_length: e.target.value })}
                      placeholder="e.g. 25"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                </div>
              </div>

              {/* Lower Body & Lengths */}
              <div className="pt-2 border-t border-gray-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-emerald-800 mb-2">
                  Waist & Garment Lengths ({adHocForm.unit})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500">Waist</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.waist}
                      onChange={(e) => setAdHocForm({ ...adHocForm, waist: e.target.value })}
                      placeholder="e.g. 34"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Hips</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.hips}
                      onChange={(e) => setAdHocForm({ ...adHocForm, hips: e.target.value })}
                      placeholder="e.g. 44"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Kaftan Length</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.shirt_kaftan_length}
                      onChange={(e) => setAdHocForm({ ...adHocForm, shirt_kaftan_length: e.target.value })}
                      placeholder="e.g. 38"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Trouser Length</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.trouser_length}
                      onChange={(e) => setAdHocForm({ ...adHocForm, trouser_length: e.target.value })}
                      placeholder="e.g. 41"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Agbada Span</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.agbada_span}
                      onChange={(e) => setAdHocForm({ ...adHocForm, agbada_span: e.target.value })}
                      placeholder="e.g. 64"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Head (Cap/Gele)</label>
                    <input
                      type="number"
                      step="0.25"
                      value={adHocForm.head_circumference}
                      onChange={(e) => setAdHocForm({ ...adHocForm, head_circumference: e.target.value })}
                      placeholder="e.g. 22.5"
                      className="w-full text-xs rounded-lg border-gray-300"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Atelier Notes / Instructions
                </label>
                <textarea
                  rows={2}
                  value={adHocForm.additional_notes}
                  onChange={(e) => setAdHocForm({ ...adHocForm, additional_notes: e.target.value })}
                  placeholder="e.g. Relaxed agbada fit, slim trouser taper."
                  className="w-full text-xs rounded-lg border-gray-300"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCustomModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="gold"
                  size="sm"
                  className="uppercase tracking-wider text-xs font-semibold"
                >
                  Apply Measurements
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
}
