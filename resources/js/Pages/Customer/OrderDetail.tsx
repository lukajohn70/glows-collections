import React from "react";
import { Head, Link } from "@inertiajs/react";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Truck,
  Package,
  FileText,
  MapPin,
  ExternalLink,
  Scissors,
} from "lucide-react";

interface OrderItem {
  id: number;
  product_name_snapshot: string;
  variant_details_snapshot: string | null;
  custom_measurements?: Record<string, any> | null;
  sku_snapshot: string;
  quantity: string;
  unit_price: string;
  line_total: string;
}

interface Shipment {
  id: number;
  shipment_reference: string;
  courier_name: string;
  tracking_number: string | null;
  dispatch_date: string;
  estimated_delivery_date: string | null;
  status: string;
  notes: string | null;
}

interface Order {
  id: number;
  uuid: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_state: string;
  delivery_lga: string | null;
  delivery_city: string;
  delivery_address: string;
  delivery_landmark: string | null;
  delivery_instructions: string | null;
  subtotal: string;
  delivery_fee: string;
  total_amount: string;
  order_status: string;
  created_at: string;
  items: OrderItem[];
  invoice?: {
    id: number;
    uuid: string;
    invoice_number: string;
    status: string;
    balance_due: string;
  };
  shipments?: Shipment[];
  latest_shipment?: Shipment;
}

interface OrderDetailProps {
  order: Order;
}

export default function OrderDetail({ order }: OrderDetailProps) {
  const steps = [
    { key: "placed", label: "Order Placed", desc: "Order recorded in system" },
    { key: "confirmed", label: "Payment Confirmed", desc: "Verified via Paystack/Bank" },
    { key: "processing", label: "Processing & Tailoring", desc: "Being tailored & packaged" },
    { key: "ready_for_dispatch", label: "Ready for Dispatch", desc: "Quality inspection passed" },
    { key: "dispatched", label: "Dispatched & In Transit", desc: "Handed over to courier" },
    { key: "delivered", label: "Delivered", desc: "Delivered to destination" },
  ];

  const getStepStatus = (index: number) => {
    const statusMap: Record<string, number> = {
      pending_payment: 0,
      payment_review: 0,
      confirmed: 1,
      processing: 2,
      ready_for_dispatch: 3,
      dispatched: 4,
      delivered: 5,
    };

    const currentStepIndex = statusMap[order.order_status] ?? 0;

    if (index < currentStepIndex) return "completed";
    if (index === currentStepIndex) return "current";
    return "upcoming";
  };

  const latestShipment = order.latest_shipment || (order.shipments && order.shipments[0]);

  return (
    <CustomerLayout>
      <Head title={`Order ${order.order_number} — Glows Collections`} />

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/customer/orders"
            className="text-xs text-brand-emerald-700 hover:underline flex items-center font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Orders
          </Link>

          {order.invoice && (
            <Link
              href={`/invoices/${order.invoice.uuid}`}
              className="inline-flex items-center text-xs font-semibold text-brand-emerald-800 bg-brand-emerald-50 border border-brand-emerald-200 px-3 py-1.5 rounded-lg hover:bg-brand-emerald-100 transition"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5 text-brand-gold" />
              <span>View Invoice {order.invoice.invoice_number}</span>
            </Link>
          )}
        </div>

        {/* Order Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
              Order Details
            </span>
            <h1 className="text-2xl font-serif font-bold text-brand-charcoal">
              {order.order_number}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Placed on {new Date(order.created_at).toLocaleDateString("en-NG", { dateStyle: "long" })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xl font-bold font-serif text-brand-emerald-800">
              {formatNaira(order.total_amount)}
            </div>
            <div className="text-xs text-gray-400 mt-1 capitalize">
              Status: <span className="font-semibold text-brand-charcoal">{order.order_status.replace("_", " ")}</span>
            </div>
          </div>
        </div>

        {/* Live Fulfilment Timeline Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
          <h3 className="font-serif text-lg font-semibold text-brand-charcoal border-b pb-3">
            Nationwide Fulfilment & Delivery Progress
          </h3>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-6 relative z-10">
              {steps.map((step, idx) => {
                const status = getStepStatus(idx);
                return (
                  <div key={step.key} className="flex flex-col items-start md:items-center text-left md:text-center space-y-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition shadow-sm ${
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
                    <div>
                      <div className="font-semibold text-xs text-brand-charcoal">
                        {step.label}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">
                        {step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Shipment Details if Dispatched */}
          {latestShipment && (
            <div className="p-4 bg-brand-cream/80 rounded-xl border border-brand-gold/40 text-xs space-y-2 mt-6">
              <div className="flex items-center space-x-2 text-brand-emerald-900 font-bold uppercase tracking-wider text-[11px]">
                <Truck className="w-4 h-4 text-brand-gold" />
                <span>Courier Dispatch Waybill Active</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-700">
                <div>
                  <span className="text-gray-500">Courier Company:</span>{" "}
                  <strong>{latestShipment.courier_name}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Tracking / Waybill #:</span>{" "}
                  <strong className="font-mono text-brand-emerald-800">
                    {latestShipment.tracking_number || "Local Hand Delivery"}
                  </strong>
                </div>
                <div>
                  <span className="text-gray-500">Dispatched Date:</span>{" "}
                  <strong>{new Date(latestShipment.dispatch_date).toLocaleDateString("en-NG")}</strong>
                </div>
              </div>
              {latestShipment.estimated_delivery_date && (
                <div className="text-[11px] text-brand-emerald-700 font-medium pt-1">
                  Estimated Arrival: {new Date(latestShipment.estimated_delivery_date).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Order Line Items & Delivery Information */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Line Items */}
          <div className="md:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-3">
              Item Snapshots ({order.items.length})
            </h3>

            <div className="divide-y divide-gray-100 text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-brand-charcoal">
                      {item.product_name_snapshot}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {item.variant_details_snapshot || item.sku_snapshot}
                    </div>
                    {item.custom_measurements && (
                      <div className="mt-1 flex items-center">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brand-gold/15 text-brand-gold-800 border border-brand-gold/30">
                          <Scissors className="w-2.5 h-2.5 mr-1" />
                          Bespoke Atelier Fit
                        </span>
                      </div>
                    )}
                    <div className="text-gray-500 pt-0.5">
                      {item.quantity} x {formatNaira(item.unit_price)}
                    </div>
                  </div>
                  <div className="font-bold text-brand-charcoal text-right text-sm">
                    {formatNaira(item.line_total)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>{formatNaira(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Nationwide Shipping:</span>
                <span>{formatNaira(order.delivery_fee)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-brand-charcoal pt-1 border-t">
                <span>Total Paid:</span>
                <span className="text-brand-emerald-800">{formatNaira(order.total_amount)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="md:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b pb-3">
              <MapPin className="w-4 h-4 text-brand-emerald-700" />
              <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                Destination Address
              </h3>
            </div>

            <div className="text-xs space-y-1.5 text-gray-600">
              <div className="font-bold text-brand-charcoal">{order.customer_name}</div>
              <div>{order.delivery_address}</div>
              <div>{order.delivery_city}, {order.delivery_state}</div>
              {order.delivery_landmark && (
                <div className="text-gray-400 text-[11px]">Landmark: {order.delivery_landmark}</div>
              )}
              <div className="pt-2 text-brand-charcoal font-semibold">
                Phone: {order.customer_phone}
              </div>
              {order.delivery_instructions && (
                <div className="pt-1 text-[11px] text-gray-400 italic">
                  Note: "{order.delivery_instructions}"
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
