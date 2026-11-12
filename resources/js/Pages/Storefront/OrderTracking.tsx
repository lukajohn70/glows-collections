import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  Search,
  Truck,
  CheckCircle,
  Package,
  AlertCircle,
  Clock,
  MapPin,
  FileText,
} from "lucide-react";

interface OrderTrackingProps {
  trackedOrder: any | null;
  queriedOrderNumber?: string;
  queriedContact?: string;
  notFound?: boolean;
}

export default function OrderTracking({
  trackedOrder,
  queriedOrderNumber = "",
  queriedContact = "",
  notFound = false,
}: OrderTrackingProps) {
  const [orderNumber, setOrderNumber] = useState(queriedOrderNumber || "");
  const [contact, setContact] = useState(queriedContact || "");

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      "/orders/track",
      { order_number: orderNumber, contact },
      { preserveState: true }
    );
  };

  const steps = [
    { key: "placed", label: "Order Placed", desc: "Recorded in system" },
    { key: "confirmed", label: "Payment Confirmed", desc: "Verified via Paystack/Bank" },
    { key: "processing", label: "Tailoring & Processing", desc: "In production atelier" },
    { key: "ready_for_dispatch", label: "Ready for Dispatch", desc: "Quality inspection passed" },
    { key: "dispatched", label: "In Transit", desc: "Handed over to courier" },
    { key: "delivered", label: "Delivered", desc: "Delivered to recipient" },
  ];

  const getStepStatus = (index: number) => {
    if (!trackedOrder) return "upcoming";

    const statusMap: Record<string, number> = {
      pending_payment: 0,
      payment_review: 0,
      confirmed: 1,
      processing: 2,
      ready_for_dispatch: 3,
      dispatched: 4,
      delivered: 5,
    };

    const currentStepIndex = statusMap[trackedOrder.order_status] ?? 0;

    if (index < currentStepIndex) return "completed";
    if (index === currentStepIndex) return "current";
    return "upcoming";
  };

  const latestShipment = trackedOrder?.latest_shipment || (trackedOrder?.shipments && trackedOrder?.shipments[0]);

  return (
    <StorefrontLayout>
      <Head title="Track Your Order — Glows Collections" />

      {/* Hero Header */}
      <div className="bg-brand-charcoal text-white py-12 px-4 sm:px-6 lg:px-8 border-b-2 border-brand-gold">
        <div className="max-w-4xl mx-auto text-center space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-brand-gold font-semibold">
            Nationwide Logistics
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-normal">
            Order & Dispatch Tracking
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 font-light max-w-md mx-auto">
            Check the live tailoring and delivery status of your order across all 36 Nigerian States & FCT.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search Box */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Order Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. GC-ORD-2026-000001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
              />
            </div>

            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Email or Phone Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 08012345678 or your@email.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
              />
            </div>

            <div className="sm:col-span-12 flex justify-end pt-2">
              <Button type="submit" variant="gold" size="sm" className="text-xs uppercase font-semibold">
                <Search className="w-3.5 h-3.5 mr-1.5" />
                Track Order
              </Button>
            </div>
          </form>
        </div>

        {notFound && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span>
              No order was found matching "<strong>{queriedOrderNumber}</strong>" with the provided contact information. Please verify your order confirmation or WhatsApp notification.
            </span>
          </div>
        )}

        {/* Tracked Order Details Result */}
        {trackedOrder && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden space-y-6">
            <div className="p-6 sm:p-8 border-b bg-brand-cream/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-brand-emerald-700 font-semibold">
                  Tracked Order
                </span>
                <h2 className="text-2xl font-serif font-bold text-brand-charcoal">
                  {trackedOrder.order_number}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Placed on {new Date(trackedOrder.created_at).toLocaleDateString("en-NG", { dateStyle: "long" })}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-lg font-bold font-serif text-brand-emerald-800">
                  {formatNaira(trackedOrder.total_amount)}
                </div>
                {trackedOrder.invoice && (
                  <Link
                    href={`/invoices/${trackedOrder.invoice.uuid}`}
                    className="text-xs text-brand-gold hover:underline inline-flex items-center font-semibold mt-1"
                  >
                    <FileText className="w-3.5 h-3.5 mr-1" />
                    View Tax Invoice
                  </Link>
                )}
              </div>
            </div>

            {/* Visual Timeline */}
            <div className="p-6 sm:p-8 space-y-6">
              <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-2">
                Live Fulfilment Progress
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                {steps.map((step, idx) => {
                  const status = getStepStatus(idx);
                  return (
                    <div key={step.key} className="flex flex-col items-start md:items-center text-left md:text-center space-y-1.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                          status === "completed"
                            ? "bg-brand-emerald-500 text-white"
                            : status === "current"
                            ? "bg-brand-gold text-brand-charcoal ring-4 ring-brand-gold/20"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {status === "completed" ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>
                      <div className="font-semibold text-xs text-brand-charcoal">
                        {step.label}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {step.desc}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Courier Shipment Info */}
              {latestShipment && (
                <div className="p-4 bg-brand-cream/80 rounded-xl border border-brand-gold/40 text-xs space-y-1.5 mt-6">
                  <div className="flex items-center space-x-2 text-brand-emerald-900 font-bold uppercase tracking-wider text-[11px]">
                    <Truck className="w-4 h-4 text-brand-gold" />
                    <span>Courier Dispatch Waybill</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-700">
                    <div>
                      <span className="text-gray-500">Courier Company:</span>{" "}
                      <strong>{latestShipment.courier_name}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Waybill / Tracking:</span>{" "}
                      <strong className="font-mono text-brand-emerald-800">
                        {latestShipment.tracking_number || "Direct Dispatch"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Dispatch Date:</span>{" "}
                      <strong>{new Date(latestShipment.dispatch_date).toLocaleDateString("en-NG")}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Items Summary */}
              <div className="pt-4 border-t space-y-2">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-brand-charcoal">
                  Items in this Order
                </h4>
                <div className="divide-y divide-gray-100 text-xs">
                  {trackedOrder.items?.map((item: any) => (
                    <div key={item.id} className="py-2 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-brand-charcoal">{item.product_name_snapshot}</div>
                        <div className="text-[11px] text-gray-400">
                          Qty: {item.quantity} &bull; {item.variant_details_snapshot}
                        </div>
                      </div>
                      <div className="font-semibold text-brand-charcoal">
                        {formatNaira(item.line_total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
