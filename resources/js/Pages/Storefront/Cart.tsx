import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import { useWishlist } from "@/Contexts/WishlistContext";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck, ArrowLeft, Heart, MessageCircle, Scissors } from "lucide-react";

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
    items_count: number;
  };
}

export default function Cart({ cart }: CartProps) {
  const { toggleWishlist } = useWishlist();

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
                    <div className="flex items-center space-x-4">
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80"}
                        alt={item.name}
                        className="w-20 h-24 object-cover rounded-lg border border-gray-100 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <Link
                          href={`/shop/products/${item.slug}`}
                          className="font-serif text-base font-medium text-brand-charcoal hover:text-brand-emerald-700 transition"
                        >
                          {item.name}
                        </Link>
                        <div className="text-xs text-gray-400 font-mono">
                          SKU: {item.sku}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.size && <span className="font-medium mr-2">Size: {item.size}</span>}
                          {item.color && <span>Color: {item.color}</span>}
                        </div>
                        {item.is_bespoke && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-gold/15 text-brand-gold-800 border border-brand-gold/30">
                              <Scissors className="w-2.5 h-2.5 mr-1" />
                              Bespoke Tailoring
                            </span>
                            {item.custom_measurements_summary && (
                              <span className="text-[11px] text-gray-500 font-mono" title={item.custom_measurements_summary}>
                                {item.custom_measurements_summary}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="text-xs text-brand-emerald-800 font-semibold pt-1">
                          {formatNaira(item.unit_price)} {item.is_fabric && <span className="font-normal text-gray-400">/ metre</span>}
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6">
                      <div className="flex items-center space-x-2">
                        <label className="text-[10px] text-gray-400 uppercase sm:hidden">Qty:</label>
                        <input
                          type="number"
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
                          className="w-20 text-xs text-center font-bold rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                        />
                        {item.is_fabric && <span className="text-xs text-gray-400">m</span>}
                      </div>

                      <div className="text-right min-w-[90px]">
                        <div className="text-sm font-bold text-brand-charcoal">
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
                    <span className="font-semibold text-brand-charcoal">
                      {formatNaira(cart.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Estimated Shipping</span>
                    <span className="text-gray-400 italic">
                      Calculated at checkout
                    </span>
                  </div>
                  <div className="pt-3 border-t flex justify-between text-sm font-bold text-brand-charcoal">
                    <span>Total Subtotal</span>
                    <span className="text-brand-emerald-800 text-base">
                      {formatNaira(cart.subtotal)}
                    </span>
                  </div>
                </div>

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
