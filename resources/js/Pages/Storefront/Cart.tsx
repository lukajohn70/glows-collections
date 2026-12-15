import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck, ArrowLeft, Heart, MessageCircle, Scissors, Tag, Ticket, Crown, X, Sparkles } from "lucide-react";

interface CartItem {
  key: string;
  variant_id: number;
  product_id: number;
  name: string;
  slug: string;
  division: string;
  sku: string;
  size: string | null;
  color: string | null;
  image: string;
  unit_price: number;
  quantity: number;
  max_stock: number;
  is_fabric: boolean;
  line_total: number;
  is_bespoke?: boolean;
  custom_measurements?: Record<string, any> | null;
  custom_measurements_summary?: string;
}

interface CartProps {
  cart: {
    items: CartItem[];
    subtotal: number;
    coupon?: {
      code: string;
      discount_amount: number;
      discount_type: string;
      discount_value: number;
      description?: string;
    } | null;
    coupon_discount?: number;
    loyalty?: {
      points: number;
      discount_amount: number;
    } | null;
    loyalty_discount?: number;
    total_discount?: number;
    final_subtotal?: number;
    items_count: number;
  };
  loyaltyAccount?: {
    tier: string;
    tier_label: string;
    points_balance: number;
    monetary_value: number;
    multiplier: number;
  } | null;
}

export default function Cart({ cart, loyaltyAccount }: CartProps) {
  const { toggleWishlist } = useWishlist();
  const [couponInput, setCouponInput] = React.useState("");
  const [applyingCoupon, setApplyingCoupon] = React.useState(false);
  const [pointsToRedeem, setPointsToRedeem] = React.useState<number>(100);
  const [applyingLoyalty, setApplyingLoyalty] = React.useState(false);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    router.post(
      "/cart/coupon",
      { code: couponInput.trim() },
      {
        preserveScroll: true,
        onSuccess: () => setCouponInput(""),
        onFinish: () => setApplyingCoupon(false),
      }
    );
  };

  const handleRemoveCoupon = () => {
    router.delete("/cart/coupon", { preserveScroll: true });
  };

  const handleApplyLoyalty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pointsToRedeem || pointsToRedeem <= 0) return;
    setApplyingLoyalty(true);
    router.post(
      "/cart/loyalty",
      { points: pointsToRedeem },
      {
        preserveScroll: true,
        onFinish: () => setApplyingLoyalty(false),
      }
    );
  };

  const handleRemoveLoyalty = () => {
    router.delete("/cart/loyalty", { preserveScroll: true });
  };

  const whatsappCartUrl = React.useMemo(() => {
    if (!cart.items || cart.items.length === 0) return "#";

    let msg = "Hello Glows Collections Atelier (Kaduna)! 🌟\n\nI would like to place an order for the items in my shopping bag:\n\n";
    cart.items.forEach((item, index) => {
      const details = [item.size, item.color].filter(Boolean).join(" / ");
      msg += `${index + 1}. *${item.name}* ${details ? `(${details})` : ""}\n`;
      if (item.is_bespoke && item.custom_measurements_summary) {
        msg += `   • Bespoke Fit: ${item.custom_measurements_summary}\n`;
      }
      msg += `   • Qty: ${item.quantity}${item.is_fabric ? "m" : ""}\n`;
      msg += `   • Line Total: ₦${Number(item.line_total).toLocaleString()}\n\n`;
    });
    msg += `*Bag Subtotal:* ₦${Number(cart.subtotal).toLocaleString()}\n\n`;
    msg += "Please confirm piece availability and share payment/delivery instructions. Thank you!";

    return `https://wa.me/2348078043667?text=${encodeURIComponent(msg)}`;
  }, [cart]);

  const handleUpdateQuantity = (key: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(key);
      return;
    }
    router.patch(
      `/cart/${key}`,
      { quantity: qty },
      { preserveScroll: true }
    );
  };

  const handleRemoveItem = (key: string) => {
    router.delete(`/cart/${key}`, { preserveScroll: true });
  };

  return (
    <StorefrontLayout cartCount={cart.items_count}>
      <Head title="Your Shopping Bag — Glows Collections" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-serif text-brand-charcoal mb-8">
          Shopping Bag ({cart.items_count} {cart.items_count === 1 ? "item" : "items"})
        </h1>

        {cart.items.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-300 p-8">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-serif text-brand-charcoal">Your Shopping Bag is Empty</h2>
            <p className="text-xs text-gray-500 mt-2 max-w-sm mx-auto">
              Explore our ready-to-wear collections, pleated skirts, bespoke auto-gele, and exquisite fabrics.
            </p>
            <Button asChild variant="gold" size="lg" className="mt-6 uppercase text-xs tracking-wider">
              <Link href="/shop">
                <span>Start Shopping</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
                {cart.items.map((item) => (
                  <div key={item.key} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4 min-w-0 flex-1">
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80"}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = "/images/icon-sm.png";
                        }}
                        className="w-20 h-24 object-cover rounded-lg border border-gray-100 flex-shrink-0"
                      />
                      <div className="space-y-1 min-w-0 flex-1">
                        <Link
                          href={`/shop/products/${item.slug}`}
                          className="font-serif text-base font-medium text-brand-charcoal hover:text-brand-emerald-700 transition-colors break-words block"
                        >
                          {item.name}
                        </Link>
                        <div className="text-xs text-gray-500 font-mono break-all">
                          SKU: {item.sku}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.size && <span className="font-medium mr-2">Size: {item.size}</span>}
                          {item.color && <span>Color: {item.color}</span>}
                        </div>
                        {item.is_bespoke && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-gold/15 text-brand-gold-800 border border-brand-gold/30 shrink-0">
                              <Scissors className="w-2.5 h-2.5 mr-1 shrink-0" />
                              Bespoke Tailoring
                            </span>
                            {item.custom_measurements_summary && (
                              <span className="text-[11px] text-gray-600 font-mono [overflow-wrap:anywhere]" title={item.custom_measurements_summary}>
                                {item.custom_measurements_summary}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="text-xs text-brand-emerald-800 font-semibold pt-1 tabular-nums">
                          {formatNaira(item.unit_price)} {item.is_fabric && <span className="font-normal text-gray-500">/ metre</span>}
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-4 sm:space-x-6 shrink-0">
                      <div className="flex items-center space-x-2">
                        <label htmlFor={`cart-qty-${item.key}`} className="text-[10px] text-gray-500 uppercase sm:sr-only">
                          Quantity
                        </label>
                        <input
                          id={`cart-qty-${item.key}`}
                          type="number"
                          inputMode={item.is_fabric ? "decimal" : "numeric"}
                          step={item.is_fabric ? "0.25" : "1"}
                          min={item.is_fabric ? "0.5" : "1"}
                          max={item.max_stock}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateQuantity(
                              item.key,
                              parseFloat(e.target.value) || 1
                            )
                          }
                          className="w-20 text-base sm:text-xs text-center font-bold rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500 tabular-nums"
                        />
                        {item.is_fabric && <span className="text-xs text-gray-500">m</span>}
                      </div>

                      <div className="text-right min-w-[90px]">
                        <div className="text-sm font-bold text-brand-charcoal tabular-nums">
                          {formatNaira(item.line_total)}
                        </div>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            toggleWishlist({
                              id: item.product_id,
                              name: item.name,
                              slug: item.slug,
                              division: item.division,
                              base_price: item.unit_price,
                              primary_image: item.image,
                            });
                            handleRemoveItem(item.key);
                          }}
                          className="text-gray-400 hover:text-rose-500 transition p-1"
                          title="Move to Wishlist"
                          aria-label="Move to Wishlist"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveItem(item.key)}
                          className="text-gray-400 hover:text-rose-600 transition p-1"
                          aria-label="Remove item"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-4">
                <Link
                  href="/shop"
                  className="text-xs text-brand-emerald-700 hover:text-brand-emerald-800 font-semibold flex items-center"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary & Checkout Action */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6 sticky top-24">
                <h3 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Bag Subtotal</span>
                    <span className="font-semibold text-brand-charcoal tabular-nums">
                      {formatNaira(cart.subtotal)}
                    </span>
                  </div>

                  {/* Active Coupon Discount Row */}
                  {cart.coupon && (
                    <div className="flex items-center justify-between gap-2 text-emerald-700 bg-emerald-50/70 p-2 rounded-lg border border-emerald-200">
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <Ticket className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-mono font-bold truncate">{cart.coupon.code}</span>
                      </div>
                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="font-bold tabular-nums">-{formatNaira(cart.coupon_discount || 0)}</span>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          aria-label="Remove coupon"
                          className="text-gray-500 hover:text-rose-600 p-0.5 rounded"
                          title="Remove Coupon"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Active Loyalty Discount Row */}
                  {cart.loyalty && (
                    <div className="flex items-center justify-between gap-2 text-brand-emerald-800 bg-[#FAF8F5] p-2 rounded-lg border border-brand-gold/30">
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <Crown className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                        <span className="truncate tabular-nums">
                          VIP Points ({cart.loyalty.points.toLocaleString()} {cart.loyalty.points === 1 ? "pt" : "pts"})
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="font-bold text-emerald-700 tabular-nums">-{formatNaira(cart.loyalty_discount || 0)}</span>
                        <button
                          type="button"
                          onClick={handleRemoveLoyalty}
                          aria-label="Remove VIP points discount"
                          className="text-gray-500 hover:text-rose-600 p-0.5 rounded"
                          title="Remove Points"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Estimated Shipping</span>
                    <span className="text-gray-500 italic">
                      Calculated at checkout
                    </span>
                  </div>

                  <div className="pt-3 border-t flex justify-between text-sm font-bold text-brand-charcoal">
                    <span>Total Subtotal</span>
                    <span className="text-brand-emerald-800 text-base font-mono tabular-nums">
                      {formatNaira(cart.final_subtotal ?? cart.subtotal)}
                    </span>
                  </div>
                </div>

                {/* Promotional Coupon Input */}
                {!cart.coupon && (
                  <form onSubmit={handleApplyCoupon} className="pt-2 border-t border-gray-100">
                    <label htmlFor="cart-coupon-input" className="block text-[10px] font-semibold uppercase tracking-wider text-gray-600 mb-1">
                      Promotional Coupon Code
                    </label>
                    <div className="flex space-x-2">
                      <input
                        id="cart-coupon-input"
                        type="text"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="done"
                        placeholder="e.g. WELCOME10"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="flex-1 text-base sm:text-xs font-mono uppercase rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        disabled={applyingCoupon || !couponInput.trim()}
                        className="text-xs shrink-0"
                      >
                        {applyingCoupon ? "..." : "Apply"}
                      </Button>
                    </div>
                  </form>
                )}

                {/* Loyalty Points Redemption Widget */}
                {loyaltyAccount && loyaltyAccount.points_balance >= 100 && !cart.loyalty && (
                  <form onSubmit={handleApplyLoyalty} className="p-3 rounded-xl bg-[#FAF8F5] border border-brand-gold/30 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-brand-charcoal flex items-center">
                        <Crown className="w-3 h-3 text-brand-gold mr-1" />
                        Redeem VIP Points
                      </span>
                      <span className="font-bold text-brand-emerald-800 font-mono">
                        {loyaltyAccount.points_balance} pts (={formatNaira(loyaltyAccount.monetary_value)})
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <select
                        value={pointsToRedeem}
                        onChange={(e) => setPointsToRedeem(parseInt(e.target.value))}
                        className="flex-1 text-xs rounded-lg border-gray-300 bg-white"
                      >
                        {[100, 200, 500, 1000, 2000].filter(p => p <= loyaltyAccount.points_balance).map((p) => (
                          <option key={p} value={p}>
                            {p} pts ({formatNaira((p / 100) * 1000)} off)
                          </option>
                        ))}
                      </select>
                      <Button
                        type="submit"
                        variant="gold"
                        size="sm"
                        disabled={applyingLoyalty}
                        className="text-xs shrink-0 font-semibold"
                      >
                        {applyingLoyalty ? "..." : "Redeem"}
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5 pt-2">
                  <Button
                    asChild
                    variant="gold"
                    size="lg"
                    className="w-full uppercase text-xs tracking-wider font-semibold shadow"
                  >
                    <Link href="/checkout">
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>

                  <a
                    href={whatsappCartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center py-3 px-4 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs uppercase tracking-wider font-semibold shadow transition"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Order Bag via WhatsApp
                  </a>

                  <p className="text-[10px] text-gray-400 text-center pt-1">
                    Accepting Instant Paystack Online Payment & Direct Bank Transfers
                  </p>
                </div>

                <div className="pt-4 border-t space-y-2 text-[11px] text-gray-500">
                  <div className="flex items-center space-x-2">
                    <Truck className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Nationwide delivery across Nigeria</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Official verified invoices & receipts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
