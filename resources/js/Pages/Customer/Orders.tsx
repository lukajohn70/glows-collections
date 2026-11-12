import React from "react";
import { Head, Link } from "@inertiajs/react";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { ShoppingBag, ArrowRight } from "lucide-react";

interface Order {
  id: number;
  uuid: string;
  order_number: string;
  delivery_state: string;
  delivery_city: string;
  total_amount: string;
  order_status: string;
  created_at: string;
  items: any[];
}

interface OrdersProps {
  orders: {
    data: Order[];
    links: any[];
    total: number;
  };
}

export default function Orders({ orders }: OrdersProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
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
    <CustomerLayout>
      <Head title="Order History — Glows Collections" />

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-brand-charcoal">
            My Order History
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            View order details, delivery progress, and attached invoices
          </p>
        </div>

        {orders.data.length === 0 ? (
          <div className="text-center py-12 text-xs text-gray-400">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-3">Order #</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Destination</th>
                  <th className="py-3 px-3 text-right">Items</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.data.map((ord) => (
                  <tr key={ord.id} className="hover:bg-gray-50/50">
                    <td className="py-3.5 px-3 font-mono font-bold text-brand-charcoal">
                      {ord.order_number}
                    </td>
                    <td className="py-3.5 px-3 text-gray-500">
                      {new Date(ord.created_at).toLocaleDateString("en-NG")}
                    </td>
                    <td className="py-3.5 px-3 text-gray-600">
                      {ord.delivery_city}, {ord.delivery_state}
                    </td>
                    <td className="py-3.5 px-3 text-right text-gray-500">
                      {ord.items?.length || 1}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-brand-charcoal">
                      {formatNaira(ord.total_amount)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <Badge variant={getStatusBadgeVariant(ord.order_status)} className="capitalize text-[10px]">
                        {ord.order_status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        href={`/customer/orders/${ord.uuid}`}
                        className="text-brand-emerald-700 font-semibold hover:underline inline-flex items-center"
                      >
                        Track Progress <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
