import React, { useState, useMemo } from "react";
import { Head, useForm, usePage } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import {
  CreditCard,
  Building,
  ShieldCheck,
  Truck,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

interface ShippingZone {
  id: number;
  name: string;
  states: string[];
  base_rate: string;
  estimated_delivery_days: number;
}

interface CartItem {
  key: string;
  name: string;
  size: string | null;
  color: string | null;
  sku: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  is_fabric: boolean;
}

interface CheckoutProps {
  cart: {
    items: CartItem[];
    subtotal: number;
    coupon?: {
      code: string;
      discount_amount: number;
    } | null;
    loyalty?: {
      points: number;
      discount_amount: number;
    } | null;
    total_discount?: number;
    final_subtotal?: number;
    items_count: number;
  };
  zones: ShippingZone[];
  bankDetails: {
    bank_name: string;
    account_name: string;
    account_number: string;
    sort_code: string;
    instructions: string;
  };
  loyaltyAccount?: {
    tier: string;
    tier_label: string;
    points_balance: number;
    monetary_value: number;
  } | null;
}

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Federal Capital Territory",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
  "Sokoto", "Taraba", "Yobe", "Zamfara"
];

export default function Checkout({ cart, zones, bankDetails }: CheckoutProps) {
  const { auth } = usePage<{ auth: { user: any | null } }>().props;

  const { data, setData, post, processing, errors } = useForm({
    customer_name: auth.user?.name || "",
    customer_email: auth.user?.email || "",
    customer_phone: "",
    delivery_state: "Lagos",
    delivery_lga: "",
    delivery_city: "",
    delivery_address: "",
    delivery_landmark: "",
    delivery_instructions: "",
    payment_method: "paystack", // 'paystack' | 'bank_transfer'
  });

  // Calculate dynamic delivery fee based on selected state
  const currentZone = useMemo(() => {
    return zones.find((zone) =>
      zone.states.map((s) => s.toLowerCase()).includes(data.delivery_state.toLowerCase())
    );
  }, [data.delivery_state, zones]);

  const deliveryFee = currentZone ? parseFloat(currentZone.base_rate) : 5000.0;
  const discountAmount = cart.total_discount || 0;
  const totalPayable = Math.max(0, cart.subtotal - discountAmount) + deliveryFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post("/checkout");
  };

  return (
    <StorefrontLayout cartCount={cart.items_count}>
      <Head title="Checkout — Glows Collections" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-serif text-brand-charcoal mb-2">
          Payment &amp; Checkout
        </h1>
        <p className="text-xs text-gray-500 mb-8">
          Complete payment first to confirm your order, reserve items, and generate your official invoice &amp; receipt.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left 2 Columns: Payment Method First, Then Contact & Delivery Details */}
            <div className="lg:col-span-7 space-y-8">
              {/* 1. Payment Method Choice (First) */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                  1. Select Payment Method
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Paystack Online */}
                  <label
                    className={`cursor-pointer rounded-xl border p-4 flex flex-col justify-between transition ${
                      data.payment_method === "paystack"
                        ? "border-brand-emerald-500 bg-brand-emerald-50/50 ring-2 ring-brand-emerald-500"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CreditCard className="w-5 h-5 text-brand-emerald-700" />
                        <span className="font-semibold text-xs text-brand-charcoal">
                          Paystack Online
                        </span>
                      </div>
                      <input
                        type="radio"
                        name="payment_method"
                        value="paystack"
                        checked={data.payment_method === "paystack"}
                        onChange={() => setData("payment_method", "paystack")}
                        className="text-brand-emerald-600 focus:ring-brand-emerald-500"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                      Instant verification via Debit Card, Bank Transfer (USSD), or Apple Pay before order confirmation.
                    </p>
                  </label>

                  {/* Manual Bank Transfer */}
                  <label
                    className={`cursor-pointer rounded-xl border p-4 flex flex-col justify-between transition ${
                      data.payment_method === "bank_transfer"
                        ? "border-brand-gold bg-brand-gold-50/50 ring-2 ring-brand-gold"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Building className="w-5 h-5 text-brand-gold-800" />
                        <span className="font-semibold text-xs text-brand-charcoal">
                          Direct Bank Transfer
                        </span>
                      </div>
                      <input
                        type="radio"
                        name="payment_method"
                        value="bank_transfer"
                        checked={data.payment_method === "bank_transfer"}
                        onChange={() => setData("payment_method", "bank_transfer")}
                        className="text-brand-gold-600 focus:ring-brand-gold-500"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                      Transfer directly to our corporate bank account and submit your proof before order confirmation.
                    </p>
                  </label>
                </div>

                {data.payment_method === "bank_transfer" && (
                  <div className="p-4 bg-brand-cream rounded-lg border border-brand-gold/30 text-xs space-y-1 mt-3 gc-panel-reveal [overflow-wrap:anywhere]">
                    <div className="font-semibold text-brand-emerald-900">
                      Corporate Bank Account:
                    </div>
                    <div className="text-gray-700 font-mono text-xs break-words">
                      <strong>Bank:</strong> {bankDetails.bank_name} &bull;{" "}
                      <strong>Account:</strong> {bankDetails.account_number} ({bankDetails.account_name})
                    </div>
                    <p className="text-[11px] text-gray-600 pt-1">
                      {bankDetails.instructions}
                    </p>
                  </div>
                )}
              </div>

              {/* 2. Customer Information */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                  2. Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      value={data.customer_name}
                      onChange={(e) => setData("customer_name", e.target.value)}
                      placeholder="e.g. Folashade Adeyemi"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.customer_name && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.customer_name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-semibold text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      required
                      value={data.customer_email}
                      onChange={(e) => setData("customer_email", e.target.value)}
                      placeholder="e.g. folashade@example.com"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.customer_email && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.customer_email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                      Phone Number (WhatsApp Preferred) *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      required
                      value={data.customer_phone}
                      onChange={(e) => setData("customer_phone", e.target.value)}
                      placeholder="e.g. 08012345678"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.customer_phone && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.customer_phone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Nationwide Delivery in Nigeria */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <h3 className="font-serif text-lg font-medium text-brand-charcoal">
                    3. Nigerian Delivery Address
                  </h3>
                  <div className="flex items-center text-xs text-brand-emerald-700">
                    <Truck className="w-3.5 h-3.5 mr-1 shrink-0" />
                    <span>Zone: {currentZone?.name || "Standard Nationwide"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="checkout-state" className="block text-xs font-semibold text-gray-700 mb-1">
                      State *
                    </label>
                    <select
                      id="checkout-state"
                      value={data.delivery_state}
                      onChange={(e) => setData("delivery_state", e.target.value)}
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    >
                      {NIGERIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="checkout-lga" className="block text-xs font-semibold text-gray-700 mb-1">
                      LGA (Local Government Area)
                    </label>
                    <input
                      id="checkout-lga"
                      type="text"
                      value={data.delivery_lga}
                      onChange={(e) => setData("delivery_lga", e.target.value)}
                      placeholder="e.g. Eti-Osa / Ikeja / Municipal"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-city" className="block text-xs font-semibold text-gray-700 mb-1">
                      City / Town *
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      value={data.delivery_city}
                      onChange={(e) => setData("delivery_city", e.target.value)}
                      placeholder="e.g. Lekki Phase 1"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.delivery_city && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.delivery_city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-landmark" className="block text-xs font-semibold text-gray-700 mb-1">
                      Notable Landmark
                    </label>
                    <input
                      id="checkout-landmark"
                      type="text"
                      value={data.delivery_landmark}
                      onChange={(e) => setData("delivery_landmark", e.target.value)}
                      placeholder="e.g. Near Admiralty Way roundabout"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-address" className="block text-xs font-semibold text-gray-700 mb-1">
                      Full Street Address *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      autoComplete="street-address"
                      required
                      value={data.delivery_address}
                      onChange={(e) => setData("delivery_address", e.target.value)}
                      placeholder="House number, street name, estate name, apartment number"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.delivery_address && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.delivery_address}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-instructions" className="block text-xs font-semibold text-gray-700 mb-1">
                      Delivery Instructions (Optional)
                    </label>
                    <input
                      id="checkout-instructions"
                      type="text"
                      value={data.delivery_instructions}
                      onChange={(e) => setData("delivery_instructions", e.target.value)}
                      placeholder="e.g. Call recipient upon arrival"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Order Review Summary & Proceed to Payment */}
            <div className="lg:col-span-5 min-w-0">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6 sticky top-24">
                <h3 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                  Summary & Line Items
                </h3>

                {/* Items Mini List */}
                <div className="max-h-60 overflow-y-auto overscroll-contain divide-y divide-gray-100 text-xs">
                  {cart.items.map((item) => (
                    <div key={item.key} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-brand-charcoal line-clamp-1 break-words">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-gray-500 tabular-nums">
                          {item.quantity} {item.is_fabric ? "m" : item.quantity === 1 ? "unit" : "units"} {item.size && `• Size: ${item.size}`}
                        </div>
                      </div>
                      <div className="font-semibold text-brand-charcoal text-right tabular-nums shrink-0">
                        {formatNaira(item.line_total)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals Breakdown */}
                <div className="space-y-3 pt-3 border-t text-xs">
                  <div className="flex justify-between gap-2 text-gray-600">
                    <span>Products Subtotal</span>
                    <span className="font-semibold text-brand-charcoal tabular-nums shrink-0">
                      {formatNaira(cart.subtotal)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between gap-2 text-emerald-700 bg-emerald-50/70 p-2 rounded-lg border border-emerald-200">
                      <span className="min-w-0 break-words">Applied Discounts ({cart.coupon ? `Coupon ${cart.coupon.code}` : "Rewards"})</span>
                      <span className="font-bold tabular-nums shrink-0">
                        -{formatNaira(discountAmount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between gap-2 text-gray-600">
                    <div className="min-w-0">
                      <span>Delivery Fee ({data.delivery_state})</span>
                      <div className="text-[10px] text-gray-500 tabular-nums">
                        {currentZone?.estimated_delivery_days ?? 3}{" "}
                        {(currentZone?.estimated_delivery_days ?? 3) === 1 ? "business day" : "business days"}
                      </div>
                    </div>
                    <span className="font-semibold text-brand-charcoal">
                      {formatNaira(deliveryFee)}
                    </span>
                  </div>

                  <div className="pt-3 border-t flex justify-between text-base font-bold text-brand-charcoal">
                    <span>Total Amount</span>
                    <span className="text-brand-emerald-800 text-lg">
                      {formatNaira(totalPayable)}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={processing}
                    variant="gold"
                    size="lg"
                    className="w-full uppercase text-xs tracking-wider font-semibold shadow-lg"
                  >
                    <span>
                      {processing
                        ? "Preparing Payment..."
                        : data.payment_method === "paystack"
                        ? "Continue to Paystack Payment"
                        : "Continue to Bank Transfer Payment"}
                    </span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>

                <div className="pt-4 border-t space-y-2 text-[11px] text-gray-400">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Order &amp; invoice are generated only after payment clears</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Truck className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Secure nationwide logistics & tracking support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </StorefrontLayout>
  );
}
