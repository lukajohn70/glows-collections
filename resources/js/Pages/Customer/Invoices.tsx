import React from "react";
import { Head, Link } from "@inertiajs/react";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import { FileText, Download, ExternalLink } from "lucide-react";

interface Invoice {
  id: number;
  uuid: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  total_amount: string;
  amount_paid: string;
  balance_due: string;
  status: string;
  receipts: any[];
}

interface InvoicesProps {
  invoices: {
    data: Invoice[];
    links: any[];
    total: number;
  };
}

export default function Invoices({ invoices }: InvoicesProps) {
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
    <CustomerLayout>
      <Head title="My Invoices & Receipts — Glows Collections" />

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-brand-charcoal">
            My Invoices & Official Receipts
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Download verified tax invoices and payment receipts for your records
          </p>
        </div>

        {invoices.data.length === 0 ? (
          <div className="text-center py-12 text-xs text-gray-400">
            No invoices found for your account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-3">Invoice Number</th>
                  <th className="py-3 px-3">Issue Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3 text-right">Total Invoiced</th>
                  <th className="py-3 px-3 text-right">Amount Paid</th>
                  <th className="py-3 px-3 text-right">Outstanding</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.data.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50/50">
                    <td className="py-3.5 px-3 font-mono font-bold text-brand-emerald-800">
                      {inv.invoice_number}
                    </td>
                    <td className="py-3.5 px-3 text-gray-500">
                      {new Date(inv.issue_date).toLocaleDateString("en-NG")}
                    </td>
                    <td className="py-3.5 px-3 text-gray-500">
                      {new Date(inv.due_date).toLocaleDateString("en-NG")}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-brand-charcoal">
                      {formatNaira(inv.total_amount)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-emerald-700">
                      {formatNaira(inv.amount_paid)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-rose-700">
                      {formatNaira(inv.balance_due)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <Badge variant={getStatusBadgeVariant(inv.status)} className="capitalize text-[10px]">
                        {inv.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3 text-right space-x-2">
                      <Link
                        href={`/invoices/${inv.uuid}`}
                        className="text-brand-emerald-700 font-semibold hover:underline"
                      >
                        View & Pay
                      </Link>
                      <a
                        href={`/invoices/${inv.uuid}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-700"
                        title="Download A4 PDF"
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
    </CustomerLayout>
  );
}
