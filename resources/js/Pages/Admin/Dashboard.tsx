import React from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  FileText,
  CreditCard,
  Building,
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Clock,
} from "lucide-react";

interface AdminDashboardProps {
  metrics: {
    total_invoices: number;
    total_invoiced_amount: number;
    total_collected_amount: number;
    total_outstanding_balance: number;
    pending_transfers_count: number;
    total_orders: number;
  };
  recentInvoices: any[];
  pendingTransfers: any[];
  recentPayments: any[];
}

export default function Dashboard({
  metrics,
  recentInvoices,
  pendingTransfers,
  recentPayments,
}: AdminDashboardProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "partially_paid":
        return "secondary";
      case "unpaid":
      case "overdue":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <AdminLayout
      title="Invoices & Payments Executive Dashboard"
      pendingTransfersCount={metrics.pending_transfers_count}
    >
      <Head title="Admin Dashboard — Glows Collections" />

      <div className="space-y-8">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Invoiced */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-gray-500 font-sans">
                Total Invoiced
              </CardTitle>
              <FileText className="w-4 h-4 text-brand-emerald-700" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-brand-charcoal">
                {formatNaira(metrics.total_invoiced_amount)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                {metrics.total_invoices} total invoices generated
              </p>
            </CardContent>
          </Card>

          {/* Card 2: Collected Payments */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-gray-500 font-sans">
                Verified Collections
              </CardTitle>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-emerald-800">
                {formatNaira(metrics.total_collected_amount)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                From Paystack & confirmed bank transfers
              </p>
            </CardContent>
          </Card>

          {/* Card 3: Outstanding Balances */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-gray-500 font-sans">
                Outstanding Balance
              </CardTitle>
              <Clock className="w-4 h-4 text-rose-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-rose-700">
                {formatNaira(metrics.total_outstanding_balance)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                Awaiting settlement or verification
              </p>
            </CardContent>
          </Card>

          {/* Card 4: Pending Bank Transfers */}
          <Card className="border border-amber-200 bg-amber-50/40 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-amber-800 font-sans">
                Transfers to Verify
              </CardTitle>
              <Building className="w-4 h-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-amber-900">
                {metrics.pending_transfers_count}
              </div>
              <Link
                href="/admin/bank-transfers"
                className="text-[11px] text-brand-emerald-800 font-semibold hover:underline mt-1 inline-flex items-center"
              >
                Open verification queue &rarr;
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* 2-Column Section: Pending Bank Transfers & Recent Invoices */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Pending Bank Transfer Submissions */}
          <div className="lg:col-span-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                  Pending Bank Transfer Submissions
                </h3>
                <p className="text-xs text-gray-400">
                  Customer proofs waiting for bank reconciliation
                </p>
              </div>
              <Link
                href="/admin/bank-transfers"
                className="text-xs text-brand-emerald-700 font-semibold hover:underline"
              >
                View All
              </Link>
            </div>

            {pendingTransfers.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400">
                No bank transfers pending verification.
              </div>
            ) : (
              <div className="divide-y divide-gray-100 text-xs">
                {pendingTransfers.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-brand-charcoal">
                        {item.sender_name}
                      </div>
                      <div className="text-gray-400 font-mono text-[11px]">
                        Ref: {item.session_reference} &bull;{" "}
                        {item.invoice?.invoice_number
                          ? `Inv: ${item.invoice.invoice_number}`
                          : item.pending_checkout?.reference
                          ? `Pre-Order: ${item.pending_checkout.reference}`
                          : "Pre-Order Transfer"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-brand-emerald-800">
                        {formatNaira(item.amount_submitted)}
                      </div>
                      <Link
                        href={`/admin/bank-transfers?status=submitted`}
                        className="text-[11px] text-brand-gold hover:underline font-medium"
                      >
                        Review & Verify
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Verified Payments */}
          <div className="lg:col-span-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                  Recent Verified Collections
                </h3>
                <p className="text-xs text-gray-400">
                  Automated receipts and ledger entries
                </p>
              </div>
            </div>

            {recentPayments.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400">
                No payments recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-gray-100 text-xs">
                {recentPayments.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-brand-charcoal">
                        {p.invoice?.invoice_number}
                      </div>
                      <div className="text-gray-400 text-[11px] capitalize">
                        Method: {p.payment_method.replace("_", " ")} &bull;{" "}
                        {new Date(p.payment_date).toLocaleDateString("en-NG")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-700">
                        +{formatNaira(p.amount)}
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {p.transaction_reference}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Invoices Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="font-serif text-base font-semibold text-brand-charcoal">
                Recent Invoices
              </h3>
              <p className="text-xs text-gray-400">
                Sequential invoices generated for orders and WhatsApp inquiries
              </p>
            </div>
            <Link
              href="/admin/invoices"
              className="text-xs text-brand-emerald-700 font-semibold hover:underline"
            >
              View Full Invoices Ledger
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-2.5 px-3">Invoice Number</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3 text-right">Paid</th>
                  <th className="py-2.5 px-3 text-right">Balance</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-brand-charcoal">
                      <Link href={`/invoices/${inv.uuid}`} className="hover:underline">
                        {inv.invoice_number}
                      </Link>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-brand-charcoal">{inv.customer_name}</div>
                      <div className="text-[11px] text-gray-400">{inv.customer_email}</div>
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
                        className="text-brand-emerald-700 hover:underline font-semibold"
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
        </div>
      </div>
    </AdminLayout>
  );
}
