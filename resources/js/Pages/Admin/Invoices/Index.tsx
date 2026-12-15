import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { PlusCircle, Search, Download, ExternalLink, Mail, MessageCircle } from "lucide-react";

interface Invoice {
  id: number;
  uuid: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  total_amount: string;
  amount_paid: string;
  balance_due: string;
  status: string;
  issue_date: string;
  due_date: string;
}

interface InvoicesIndexProps {
  invoices: {
    data: Invoice[];
    links: any[];
    total: number;
  };
  filters: {
    status?: string;
    search?: string;
  };
}

export default function InvoicesIndex({ invoices, filters }: InvoicesIndexProps) {
  const [search, setSearch] = useState(filters.search || "");
  const [status, setStatus] = useState(filters.status || "");

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get("/admin/invoices", { search, status }, { preserveState: true });
  };

  const getStatusBadgeVariant = (s: string) => {
    switch (s) {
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
    <AdminLayout title="Invoices Management">
      <Head title="Invoices — Glows Collections Admin" />

      <div className="space-y-6">
        {/* Actions & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <form onSubmit={handleFilter} className="flex items-center space-x-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search by invoice number or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs rounded-md border-gray-300 w-64 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
            >
              <option value="">All Statuses</option>
              <option value="unpaid">Unpaid</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
            <Button type="submit" variant="outline" size="sm" className="text-xs">
              <Search className="w-3.5 h-3.5 mr-1" /> Search
            </Button>
          </form>

          <Button asChild variant="gold" size="sm" className="text-xs uppercase font-semibold">
            <Link href="/admin/invoices/create">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Create Assisted Invoice
            </Link>
          </Button>
        </div>

        {/* Invoices Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-brand-emerald-900 text-white uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.data.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50/50">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-emerald-800">
                      <Link href={`/invoices/${inv.uuid}`} className="hover:underline">
                        {inv.invoice_number}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-brand-charcoal">{inv.customer_name}</div>
                      <div className="text-[11px] text-gray-400">{inv.customer_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">
                      {new Date(inv.issue_date).toLocaleDateString("en-NG")}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">
                      {new Date(inv.due_date).toLocaleDateString("en-NG")}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-brand-charcoal">
                      {formatNaira(inv.total_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                      {formatNaira(inv.amount_paid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-rose-700">
                      {formatNaira(inv.balance_due)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge variant={getStatusBadgeVariant(inv.status)} className="capitalize text-[10px]">
                        {inv.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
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
                        className="text-gray-400 hover:text-gray-700 font-medium"
                      >
                        PDF
                      </a>
                      {inv.customer_email && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Resend official PDF invoice to ${inv.customer_email}?`)) {
                              router.post(`/admin/invoices/${inv.id}/resend-email`, {}, { preserveScroll: true });
                            }
                          }}
                          className="text-gray-400 hover:text-brand-emerald-700 transition inline-flex items-center"
                          title={`Resend invoice PDF to ${inv.customer_email}`}
                        >
                          <Mail className="w-3.5 h-3.5 inline ml-1" />
                        </button>
                      )}
                      {inv.customer_phone && (
                        <a
                          href={`https://wa.me/${inv.customer_phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                            `Hello ${inv.customer_name}, here is your official Glows Collections invoice #${inv.invoice_number} for ₦${Number(inv.total_amount).toLocaleString()}: ${typeof window !== "undefined" ? window.location.origin : ""}/invoices/${inv.uuid}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-emerald-600 transition inline-flex items-center"
                          title={`Share invoice on WhatsApp with ${inv.customer_name} (${inv.customer_phone})`}
                        >
                          <MessageCircle className="w-3.5 h-3.5 inline ml-1 text-emerald-600" />
                        </a>
                      )}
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
