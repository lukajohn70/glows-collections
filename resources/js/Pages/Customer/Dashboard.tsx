import React from "react";
import { Head, Link } from "@inertiajs/react";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { ShoppingBag, FileText, ArrowRight, Clock, CheckCircle } from "lucide-react";

interface CustomerDashboardProps {
  recentOrders: any[];
  recentInvoices: any[];
  metrics: {
    total_spent: number;
    active_orders: number;
    total_orders: number;
  };
}

export default function Dashboard({
  recentOrders,
  recentInvoices,
  metrics,
}: CustomerDashboardProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "delivered":
      case "paid":
        return "success";
      case "processing":
      case "dispatched":
      case "partially_paid":
        return "secondary";
      case "cancelled":
      case "overdue":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <CustomerLayout>
      <Head title="My Account — Glows Collections" />

      <div className="space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase text-gray-500 font-sans">
                Active Orders
              </CardTitle>
              <ShoppingBag className="w-4 h-4 text-brand-emerald-700" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-brand-charcoal">
                {metrics.active_orders}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">In tailoring or dispatch</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase text-gray-500 font-sans">
                Total Orders Placed
              </CardTitle>
              <Clock className="w-4 h-4 text-brand-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-brand-charcoal">
                {metrics.total_orders}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Across all seasons</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase text-gray-500 font-sans">
                Total Settled Value
              </CardTitle>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-emerald-800">
                {formatNaira(metrics.total_spent)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Verified payments</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-serif text-base font-semibold text-brand-charcoal">
              Recent Orders
            </h3>
            <Link
              href="/customer/orders"
              className="text-xs text-brand-emerald-700 font-semibold hover:underline"
            >
              View All Orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-400">
              You haven't placed any orders yet.{" "}
              <Link href="/shop" className="text-brand-emerald-700 underline ml-1">
                Explore our collections &rarr;
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                    <th className="py-2.5 px-3">Order Number</th>
                    <th className="py-2.5 px-3">Items</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-3 font-mono font-bold text-brand-charcoal">
                        {ord.order_number}
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {ord.items?.length || 1} item(s)
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {new Date(ord.created_at).toLocaleDateString("en-NG")}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-brand-charcoal">
                        {formatNaira(ord.total_amount)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant={getStatusBadgeVariant(ord.order_status)} className="capitalize text-[10px]">
                          {ord.order_status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/customer/orders/${ord.uuid}`}
                          className="text-brand-emerald-700 font-semibold hover:underline"
                        >
                          Track & View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Invoices Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-serif text-base font-semibold text-brand-charcoal">
              My Invoices & Receipts
            </h3>
            <Link
              href="/customer/invoices"
              className="text-xs text-brand-emerald-700 font-semibold hover:underline"
            >
              View All Invoices
            </Link>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-400">
              No invoices generated yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                    <th className="py-2.5 px-3">Invoice Number</th>
                    <th className="py-2.5 px-3">Issue Date</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 px-3 text-right">Paid</th>
                    <th className="py-2.5 px-3 text-right">Balance</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-3 font-mono font-bold text-brand-emerald-800">
                        {inv.invoice_number}
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {new Date(inv.issue_date).toLocaleDateString("en-NG")}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-brand-charcoal">
                        {formatNaira(inv.total_amount)}
                      </td>
                      <td className="py-3 px-3 text-right text-emerald-700 font-semibold">
                        {formatNaira(inv.amount_paid)}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-rose-700">
                        {formatNaira(inv.balance_due)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant={getStatusBadgeVariant(inv.status)} className="capitalize text-[10px]">
                          {inv.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        <Link
                          href={`/invoices/${inv.uuid}`}
                          className="text-brand-emerald-700 font-semibold hover:underline"
                        >
                          View
                        </Link>
                        <a
                          href={`/invoices/${inv.uuid}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-gray-700"
                        >
                          PDF
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
}
