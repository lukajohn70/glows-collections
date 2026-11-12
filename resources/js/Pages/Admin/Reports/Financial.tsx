import React from "react";
import { Head } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import { Download, CreditCard, Building, CheckCircle, Clock, PieChart, ShieldCheck } from "lucide-react";

interface DivisionSale {
  division: string;
  total_revenue: number;
  units_sold: number;
}

interface FinancialReportProps {
  metrics: {
    total_invoiced: number;
    total_collected: number;
    paystack_total: number;
    bank_transfer_total: number;
    outstanding_balance: number;
  };
  divisionSales: DivisionSale[];
  statusCounts: any[];
}

export default function Financial({
  metrics,
  divisionSales,
  statusCounts,
}: FinancialReportProps) {
  return (
    <AdminLayout title="Financial Reporting & Gateway Reconciliation">
      <Head title="Financial Reports — Glows Collections Admin" />

      <div className="space-y-8">
        {/* Header Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-brand-charcoal">
              Executive Financial Statement
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Reconciled ledger metrics derived from verified payments
            </p>
          </div>

          <Button asChild variant="gold" size="sm" className="text-xs uppercase font-semibold">
            <a href="/admin/reports/export-csv" download>
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export Full Ledger CSV
            </a>
          </Button>
        </div>

        {/* 5-Card Financial Reconciliation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Total Invoiced */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-gray-500 font-sans">
                Total Invoiced Value
              </CardTitle>
              <Clock className="w-4 h-4 text-brand-emerald-700" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-brand-charcoal">
                {formatNaira(metrics.total_invoiced)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">All invoices issued</p>
            </CardContent>
          </Card>

          {/* Paystack Collections */}
          <Card className="border border-emerald-100 bg-emerald-50/20 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-emerald-800 font-sans">
                Paystack Online Collections
              </CardTitle>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-emerald-800">
                {formatNaira(metrics.paystack_total)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Direct card & USSD settlements</p>
            </CardContent>
          </Card>

          {/* Bank Transfer Collections */}
          <Card className="border border-amber-100 bg-amber-50/20 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-amber-800 font-sans">
                Bank Transfer Collections
              </CardTitle>
              <Building className="w-4 h-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-amber-900">
                {formatNaira(metrics.bank_transfer_total)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Verified against bank statements</p>
            </CardContent>
          </Card>

          {/* Total Verified Revenue */}
          <Card className="border border-gray-100 shadow-sm sm:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-emerald-800 font-sans">
                Total Realized Inflow (Collected)
              </CardTitle>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-serif text-emerald-900">
                {formatNaira(metrics.total_collected)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Combined Paystack and manual bank transfers confirmed in ledger.
              </p>
            </CardContent>
          </Card>

          {/* Outstanding Balance */}
          <Card className="border border-rose-100 bg-rose-50/20 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-rose-800 font-sans">
                Outstanding Balance Due
              </CardTitle>
              <ShieldCheck className="w-4 h-4 text-rose-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-rose-700">
                {formatNaira(metrics.outstanding_balance)}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Unpaid or partially paid balances</p>
            </CardContent>
          </Card>
        </div>

        {/* Division Sales Performance Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="flex items-center space-x-2 border-b pb-3">
            <PieChart className="w-5 h-5 text-brand-gold" />
            <h3 className="font-serif text-base font-semibold text-brand-charcoal">
              Revenue & Volume by Product Division
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-2.5 px-3">Division</th>
                  <th className="py-2.5 px-3 text-center">Units / Metres Sold</th>
                  <th className="py-2.5 px-3 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {divisionSales.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-gray-400">
                      No division sales recorded yet.
                    </td>
                  </tr>
                ) : (
                  divisionSales.map((ds, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="py-3 px-3 font-semibold text-brand-charcoal capitalize">
                        {ds.division.replace("-", " ")}
                      </td>
                      <td className="py-3 px-3 text-center text-gray-600 font-medium">
                        {ds.units_sold}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-brand-emerald-800">
                        {formatNaira(ds.total_revenue)}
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
