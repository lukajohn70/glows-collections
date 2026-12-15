import React, { useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  ArrowLeft,
  Truck,
  CheckCircle,
  Clock,
  Package,
  FileText,
  MapPin,
  Send,
  Download,
  Mail,
  MessageCircle,
  Check,
} from "lucide-react";

interface OrderItem {
  id: number;
  product_name_snapshot: string;
  variant_details_snapshot: string | null;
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
  shipping_cost: string | null;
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
  order_channel: string;
  notes: string | null;
  created_at: string;
  items: OrderItem[];
  invoice?: {
    id: number;
    uuid: string;
    invoice_number: string;
    status: string;
    amount_paid: string;
    balance_due: string;
  };
  shipments: Shipment[];
}

interface OrderShowProps {
  order: Order;
}

export default function Show({ order }: OrderShowProps) {
  const [showShipmentModal, setShowShipmentModal] = useState(false);

  // Status update form
  const statusForm = useForm({
    order_status: order.order_status,
    notes: "",
  });

  // Shipment dispatch form
  const shipmentForm = useForm({
    courier_name: "GIG Logistics",
    tracking_number: "",
    dispatch_date: new Date().toISOString().split("T")[0],
    estimated_delivery_date: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
    shipping_cost: order.delivery_fee,
    notes: "",
  });

  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    statusForm.patch(`/admin/orders/${order.id}/status`);
  };

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    shipmentForm.post(`/admin/orders/${order.id}/shipment`, {
      onSuccess: () => setShowShipmentModal(false),
    });
  };

  const getWhatsAppTrackingUrl = (s: Shipment) => {
    const cleanPhone = (order.customer_phone || "").replace(/\D/g, "");
    const intlPhone = cleanPhone.startsWith("0") ? `234${cleanPhone.slice(1)}` : cleanPhone;
    const trackingUrl = typeof window !== "undefined"
      ? `${window.location.origin}/orders/track/${order.uuid}`
      : `/orders/track/${order.uuid}`;
    const text = `Hello *${order.customer_name}*,\n\nYour Glows Collections order *#${order.order_number}* has been dispatched via *${s.courier_name}*!\n\n📦 *Waybill Number:* ${s.tracking_number || "In-House Dispatch"}\n🔗 *Live Tracking Link:* ${trackingUrl}\n\nOur concierge team is at your service if you have any questions.\n\nWarm regards,\n*Glows Collections Atelier*`;
    return `https://wa.me/${intlPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <AdminLayout title={`Order Fulfilment — ${order.order_number}`}>
      <Head title={`Order ${order.order_number} — Admin`} />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin/orders"
            className="text-xs text-brand-emerald-700 hover:underline flex items-center font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Orders
          </Link>

          <div className="flex items-center space-x-3">
            {order.invoice && (
              <Link
                href={`/invoices/${order.invoice.uuid}`}
                className="text-xs font-semibold text-brand-emerald-800 bg-white border border-brand-emerald-300 px-3 py-1.5 rounded-md hover:bg-brand-emerald-50 transition"
              >
                View Invoice ({order.invoice.invoice_number})
              </Link>
            )}
            <Button
              onClick={() => setShowShipmentModal(true)}
              variant="gold"
              size="sm"
              className="text-xs uppercase font-semibold"
            >
              <Truck className="w-3.5 h-3.5 mr-1.5" />
              Dispatch Shipment
            </Button>
          </div>
        </div>

        {/* Order Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xl font-bold text-brand-charcoal">
                {order.order_number}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                order.order_channel === "assisted_whatsapp"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-gray-100 text-gray-700"
              }`}>
                {order.order_channel === "assisted_whatsapp" ? "WhatsApp Order" : "Online Checkout"}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Received on {new Date(order.created_at).toLocaleDateString("en-NG", { dateStyle: "long" })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xl font-bold font-serif text-brand-emerald-800">
              {formatNaira(order.total_amount)}
            </div>
            <div className="text-xs text-gray-500 capitalize mt-0.5">
              Status: <strong className="text-brand-charcoal">{order.order_status.replace("_", " ")}</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Line Items & Shipments */}
          <div className="lg:col-span-8 space-y-6">
            {/* Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-3">
                Order Items Snapshot ({order.items.length})
              </h3>

              <div className="divide-y divide-gray-100 text-xs">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-brand-charcoal">
                        {item.product_name_snapshot}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        SKU: {item.sku_snapshot} &bull; {item.variant_details_snapshot}
                      </div>
                      <div className="text-gray-500 pt-0.5">
                        Qty: {parseFloat(item.quantity)} x {formatNaira(item.unit_price)}
                      </div>
                    </div>
                    <div className="font-bold text-brand-charcoal text-sm">
                      {formatNaira(item.line_total)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t space-y-1 text-xs text-right">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>{formatNaira(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charge:</span>
                  <span>{formatNaira(order.delivery_fee)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-brand-charcoal pt-1 border-t">
                  <span>Total Payable:</span>
                  <span className="text-brand-emerald-800">{formatNaira(order.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Shipment History */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-3">
                Shipment & Waybill Records ({order.shipments.length})
              </h3>

              {order.shipments.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-400">
                  No shipments dispatched yet for this order. Click "Dispatch Shipment" above to create one.
                </div>
              ) : (
                <div className="divide-y divide-gray-100 text-xs">
                  {order.shipments.map((s) => (
                    <div key={s.id} className="py-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-brand-charcoal text-sm">
                          {s.shipment_reference}
                        </span>
                        <Badge
                          variant={s.status === "delivered" ? "success" : "secondary"}
                          className="capitalize text-[10px]"
                        >
                          {s.status.replace("_", " ")}
                        </Badge>
                      </div>

                      <div className="text-gray-600">
                        <strong>Courier:</strong> {s.courier_name} &bull;{" "}
                        <strong>Waybill:</strong>{" "}
                        <span className="font-mono font-semibold text-brand-emerald-800">
                          {s.tracking_number || "In-House Dispatch"}
                        </span>
                      </div>

                      <div className="text-[11px] text-gray-400">
                        Dispatched: {new Date(s.dispatch_date).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                        {s.estimated_delivery_date &&
                          ` • ETA: ${new Date(s.estimated_delivery_date).toLocaleDateString("en-NG", { dateStyle: "medium" })}`}
                        {s.shipping_cost && ` • Cost: ${formatNaira(s.shipping_cost)}`}
                      </div>

                      {/* Shipment Action Toolbar */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={`/admin/shipments/${s.id}/waybill`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-[11px] font-semibold text-brand-emerald-800 bg-white border border-brand-emerald-300 px-2.5 py-1 rounded hover:bg-brand-emerald-50 transition shadow-xs"
                          title="Download printable A4 Dispatch Waybill & Packing Slip"
                        >
                          <Download className="w-3 h-3 mr-1 text-brand-gold" />
                          Waybill Slip (PDF)
                        </a>

                        <button
                          type="button"
                          onClick={() => router.post(`/admin/shipments/${s.id}/resend-email`, {}, { preserveScroll: true })}
                          className="inline-flex items-center text-[11px] font-semibold text-gray-700 bg-white border border-gray-200 px-2.5 py-1 rounded hover:bg-gray-50 transition shadow-xs"
                          title="Resend dispatch notification email to customer"
                        >
                          <Mail className="w-3 h-3 mr-1 text-gray-400" />
                          Resend Email
                        </button>

                        <a
                          href={getWhatsAppTrackingUrl(s)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded hover:bg-emerald-100 transition shadow-xs"
                          title="Send dispatch & waybill update via WhatsApp"
                        >
                          <MessageCircle className="w-3 h-3 mr-1 text-emerald-600" />
                          WhatsApp Customer
                        </a>

                        {s.status !== "delivered" && (
                          <button
                            type="button"
                            onClick={() => router.patch(`/admin/shipments/${s.id}/status`, { status: "delivered" }, { preserveScroll: true })}
                            className="inline-flex items-center text-[11px] font-semibold text-white bg-brand-emerald-800 hover:bg-brand-emerald-900 px-2.5 py-1 rounded transition shadow-xs ml-auto"
                            title="Mark this shipment as successfully delivered"
                          >
                            <Check className="w-3 h-3 mr-1" />
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Fulfilment Controls & Delivery Info */}
          <div className="lg:col-span-4 space-y-6">
            {/* Status Transition Control */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h3 className="font-serif text-base font-semibold text-brand-charcoal border-b pb-2">
                Update Order Status
              </h3>

              <form onSubmit={handleStatusUpdate} className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Current Fulfilment Status
                  </label>
                  <select
                    value={statusForm.data.order_status}
                    onChange={(e) => statusForm.setData("order_status", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="pending_payment">Pending Payment</option>
                    <option value="payment_review">Payment Review</option>
                    <option value="confirmed">Confirmed (Payment Received)</option>
                    <option value="processing">Processing & Tailoring</option>
                    <option value="ready_for_dispatch">Ready for Dispatch</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Staff Notes (Appended)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Fabric cut, sent to master tailor."
                    value={statusForm.data.notes}
                    onChange={(e) => statusForm.setData("notes", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={statusForm.processing}
                  variant="gold"
                  size="sm"
                  className="w-full uppercase font-semibold text-xs"
                >
                  {statusForm.processing ? "Updating..." : "Update Order Status"}
                </Button>
              </form>
            </div>

            {/* Destination Address */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-3">
              <div className="flex items-center space-x-2 border-b pb-2">
                <MapPin className="w-4 h-4 text-brand-emerald-700" />
                <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                  Delivery Destination
                </h3>
              </div>

              <div className="text-xs space-y-1 text-gray-600">
                <div className="font-bold text-brand-charcoal">{order.customer_name}</div>
                <div>{order.delivery_address}</div>
                <div>{order.delivery_city}, {order.delivery_state}</div>
                {order.delivery_landmark && (
                  <div className="text-gray-400 text-[11px]">Landmark: {order.delivery_landmark}</div>
                )}
                <div className="pt-2 font-semibold text-brand-charcoal">
                  Phone: {order.customer_phone}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dispatch Shipment Modal */}
        {showShipmentModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-emerald-800">
                <Truck className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif text-lg font-bold text-brand-charcoal">
                  Dispatch Nationwide Shipment
                </h3>
              </div>
              <p className="text-xs text-gray-500">
                Record the courier waybill to advance the order to DISPATCHED.
              </p>

              <form onSubmit={handleCreateShipment} className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Courier Company *
                  </label>
                  <select
                    value={shipmentForm.data.courier_name}
                    onChange={(e) => shipmentForm.setData("courier_name", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="GIG Logistics">GIG Logistics</option>
                    <option value="DHL Express Nigeria">DHL Express Nigeria</option>
                    <option value="Kwik Delivery">Kwik Delivery</option>
                    <option value="Red Star Express (FedEx)">Red Star Express (FedEx)</option>
                    <option value="Speedaf Logistics">Speedaf Logistics</option>
                    <option value="In-House Private Dispatch">In-House Private Dispatch</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Waybill / Tracking Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. GIG-LOS-99882211"
                    value={shipmentForm.data.tracking_number}
                    onChange={(e) => shipmentForm.setData("tracking_number", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      Dispatch Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={shipmentForm.data.dispatch_date}
                      onChange={(e) => shipmentForm.setData("dispatch_date", e.target.value)}
                      className="w-full text-xs rounded-md border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      Estimated Arrival
                    </label>
                    <input
                      type="date"
                      value={shipmentForm.data.estimated_delivery_date}
                      onChange={(e) => shipmentForm.setData("estimated_delivery_date", e.target.value)}
                      className="w-full text-xs rounded-md border-gray-300"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowShipmentModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="gold"
                    size="sm"
                    disabled={shipmentForm.processing}
                    className="font-semibold"
                  >
                    {shipmentForm.processing ? "Dispatching..." : "Confirm Dispatch"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
