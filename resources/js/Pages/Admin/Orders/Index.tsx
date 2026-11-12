import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { Search, ShoppingBag, Eye, Truck } from "lucide-react";

interface Order {
  id: number;
  uuid: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_state: string;
  total_amount: string;
  order_status: string;
  order_channel: string;
  created_at: string;
  invoice?: {
    id: number;
    uuid: string;
    invoice_number: string;
    status: string;
    balance_due: string;
  };
}

interface OrdersIndexProps {
  orders: {
    data: Order[];
    links: any[];
    total: number;
  };
  filters: {
    status?: string;
    channel?: string;
    search?: string;
  };
}

export default function OrdersIndex({ orders, filters }: OrdersIndexProps) {
  const [search, setSearch] = useState(filters.search || "");
  const [status, setStatus] = useState(filters.status || "");
  const [channel, setChannel] = useState(filters.channel || "");

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get("/admin/orders", { search, status, channel }, { preserveState: true });
  };

  const getStatusBadgeVariant = (s: string) => {
    switch (s) {
      case "delivered":
        return "success";
      case "processing":
      case "dispatched":
      case "confirmed":
        return "secondary";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <AdminLayout title="Orders & Fulfilment Management">
      <Head title="Orders — Glows Collections Admin" />

      <div className="space-y-6">
        {/* Actions & Filters */}
        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by order #, customer, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs rounded-md border-gray-300 w-64 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
          >
            <option value="">All Fulfilment Statuses</option>
            <option value="pending_payment">Pending Payment</option>
            <option value="payment_review">Payment Review</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing & Tailoring</option>
            <option value="ready_for_dispatch">Ready for Dispatch</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
          </select>

          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
          >
            <option value="">All Sales Channels</option>
            <option value="online">Online Web Store</option>
            <option value="assisted_whatsapp">WhatsApp Assisted Order</option>
          </select>

          <Button type="submit" variant="outline" size="sm" className="text-xs">
            <Search className="w-3.5 h-3.5 mr-1" /> Filter Orders
          </Button>
        </form>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-brand-emerald-900 text-white uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-4">Order Number</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4 text-right">Order Total</th>
                  <th className="py-3 px-4 text-center">Fulfilment Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.data.map((ord) => (
                    <tr key={ord.id} className="hover:bg-gray-50/50">
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-charcoal">
                        <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                          {ord.order_number}
                        </Link>
                        <div className="text-[11px] text-gray-400">
                          {new Date(ord.created_at).toLocaleDateString("en-NG")}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-brand-charcoal">{ord.customer_name}</div>
                        <div className="text-[11px] text-gray-400">{ord.customer_phone}</div>
                      </td>

                      <td className="py-3.5 px-4 text-gray-600">
                        {ord.delivery_state}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold ${
                          ord.order_channel === "assisted_whatsapp"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-700"
                        }`}>
                          {ord.order_channel === "assisted_whatsapp" ? "WhatsApp" : "Online"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-brand-charcoal text-sm">
                        {formatNaira(ord.total_amount)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <Badge variant={getStatusBadgeVariant(ord.order_status)} className="capitalize text-[10px]">
                          {ord.order_status.replace("_", " ")}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-2">
                        <Button asChild variant="outline" size="sm" className="h-7 text-[11px] px-2.5">
                          <Link href={`/admin/orders/${ord.id}`}>
                            <Eye className="w-3.5 h-3.5 mr-1" /> Manage
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
