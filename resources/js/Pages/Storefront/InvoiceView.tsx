import React, { useState } from "react";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { Card, CardContent } from "@/Components/ui/card";
import { formatNaira } from "@/lib/utils";
import GlowsLogo from "@/Components/Brand/GlowsLogo";
import {
  Download,
  Mail,
  MessageCircle,
  CreditCard,
  Building,
  CheckCircle,
  Clock,
  FileText,
  Upload,
  AlertCircle,
  Receipt,
} from "lucide-react";

interface InvoiceItem {
  id: number;
  description_snapshot: string;
  sku_snapshot: string | null;
  quantity: string;
  unit_price: string;
  line_total: string;
}

interface Payment {
  id: number;
  payment_method: string;
  amount: string;
  transaction_reference: string;
  payment_date: string;
  verification_status: string;
}

interface BankTransferSubmission {
  id: number;
  amount_submitted: string;
  transfer_date: string;
  sender_name: string;
  session_reference: string;
  verification_status: string;
}

interface PaymentReceipt {
  id: number;
  receipt_number: string;
  amount_received: string;
  balance_remaining: string;
  issued_at: string;
}

interface Invoice {
  id: number;
  uuid: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  currency: string;
  subtotal: string;
  delivery_fee: string;
  discount_amount: string;
  tax_amount: string;
  total_amount: string;
  amount_paid: string;
  balance_due: string;
  status: "draft" | "issued" | "unpaid" | "partially_paid" | "paid" | "overdue" | "cancelled";
  issue_date: string;
  due_date: string;
  terms: string | null;
  items: InvoiceItem[];
  payments: Payment[];
  bank_transfer_submissions: BankTransferSubmission[];
  receipts: PaymentReceipt[];
}

interface InvoiceViewProps {
  invoice: Invoice;
  bankDetails: {
    bank_name: string;
    account_name: string;
    account_number: string;
    sort_code: string;
    narration: string;
  };
}

export default function InvoiceView({ invoice, bankDetails }: InvoiceViewProps) {
  const { flash } = usePage<PageProps>().props;

  const [activeTab, setActiveTab] = useState<"bank" | "paystack">("bank");

  // Bank transfer submission form
  const { data, setData, post, processing, errors, reset } = useForm<{
    amount_submitted: string;
    transfer_date: string;
    sender_name: string;
    bank_name: string;
    session_reference: string;
    proof_file: File | null;
  }>({
    amount_submitted: invoice.balance_due,
    transfer_date: new Date().toISOString().split("T")[0],
    sender_name: invoice.customer_name,
    bank_name: "",
    session_reference: "",
    proof_file: null,
  });

  const [isEmailing, setIsEmailing] = useState(false);

  const handleEmailPdf = () => {
    setIsEmailing(true);
    router.post(
      `/invoices/${invoice.uuid}/email`,
      {},
      {
        preserveScroll: true,
        onFinish: () => setIsEmailing(false),
      }
    );
  };

  const handleBankTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(`/invoices/${invoice.uuid}/bank-transfer`, {
      onSuccess: () => reset("session_reference", "proof_file"),
    });
  };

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

  const isFullyPaid = parseFloat(invoice.balance_due) <= 0;

  return (
    <StorefrontLayout>
      <Head title={`Invoice ${invoice.invoice_number} — Glows Collections`} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Flash Notifications */}
        {flash?.success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{flash.success}</span>
          </div>
        )}

        {/* Invoice Control Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-widest text-brand-emerald-700 font-semibold">
              Official Tax Invoice
            </span>
            <div className="flex items-center space-x-3 mt-1">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-brand-charcoal">
                {invoice.invoice_number}
              </h1>
              <Badge variant={getStatusBadgeVariant(invoice.status)} className="capitalize text-xs">
                {invoice.status.replace("_", " ")}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              href={`https://wa.me/2348078043667?text=${encodeURIComponent(
                `Hello Glows Collections, I am inquiring regarding Invoice #${invoice.invoice_number} (Total: ₦${Number(invoice.total_amount).toLocaleString()}, Balance Due: ₦${Number(invoice.balance_due).toLocaleString()}). Link: ${typeof window !== "undefined" ? window.location.href : ""}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 px-3.5 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition shadow-sm"
              title="Chat with Kaduna atelier on WhatsApp regarding this invoice"
            >
              <MessageCircle className="w-4 h-4 mr-1.5" />
              WhatsApp Atelier
            </a>

            <button
              type="button"
              disabled={isEmailing}
              onClick={handleEmailPdf}
              className="inline-flex items-center justify-center h-10 px-3.5 rounded-md border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition shadow-sm"
              title="Send A4 PDF invoice to customer email address"
            >
              <Mail className="w-4 h-4 mr-1.5 text-brand-emerald-700" />
              {isEmailing ? "Sending..." : "Email PDF"}
            </button>

            <a
              href={`/invoices/${invoice.uuid}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 px-3.5 rounded-md border border-brand-emerald-500 bg-white text-xs font-semibold text-brand-emerald-700 hover:bg-brand-emerald-50 transition shadow-sm"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Download PDF
            </a>
          </div>
        </div>

        {/* The Invoice Document Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden mb-12">
          {/* Emerald Top Trim */}
          <div className="h-2 bg-gradient-to-r from-brand-emerald-600 via-brand-gold to-brand-emerald-600" />

          <div className="p-8 sm:p-12 space-y-8">
            {/* Header / Brand */}
            <div className="flex flex-col sm:flex-row justify-between items-start border-b pb-8 gap-6">
              <div>
                <GlowsLogo size="md" />
                <p className="text-xs text-gray-500 mt-3 max-w-xs">
                  Luxury Ready-to-Wear, Fabrics & Handcrafted Headwear. Kaduna, Nigeria.
                </p>
                <div className="text-xs text-gray-400 mt-1">
                  care@glowscollections.com &bull; 08078043667
                </div>
              </div>

              <div className="text-left sm:text-right space-y-1 text-xs">
                <div className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
                  Invoice Summary
                </div>
                <div className="font-mono text-sm font-bold text-brand-charcoal">
                  {invoice.invoice_number}
                </div>
                <div className="text-gray-500">
                  <span className="font-medium">Issue Date:</span>{" "}
                  {new Date(invoice.issue_date).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                </div>
                <div className="text-gray-500">
                  <span className="font-medium">Due Date:</span>{" "}
                  {new Date(invoice.due_date).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                </div>
              </div>
            </div>

            {/* Billed To */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
              <div className="space-y-1">
                <div className="font-semibold text-brand-emerald-900 uppercase tracking-wider text-[11px]">
                  Billed To (Customer):
                </div>
                <div className="text-sm font-bold text-brand-charcoal">{invoice.customer_name}</div>
                <div className="text-gray-600">{invoice.customer_email}</div>
                <div className="text-gray-600">{invoice.customer_phone}</div>
                {invoice.delivery_address && (
                  <div className="text-gray-500 pt-1 leading-relaxed">{invoice.delivery_address}</div>
                )}
              </div>

              <div className="sm:text-right space-y-1">
                <div className="font-semibold text-brand-emerald-900 uppercase tracking-wider text-[11px]">
                  Payment Status:
                </div>
                <div className="text-sm font-bold capitalize text-brand-charcoal">
                  {invoice.status.replace("_", " ")}
                </div>
                <div className="text-gray-500">Currency: Nigerian Naira (₦ NGN)</div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-brand-emerald-900 text-white uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4 text-left rounded-l-md">Item & Description</th>
                    <th className="py-3 px-4 text-center">SKU</th>
                    <th className="py-3 px-4 text-center">Qty / Metres</th>
                    <th className="py-3 px-4 text-right">Unit Price</th>
                    <th className="py-3 px-4 text-right rounded-r-md">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoice.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50">
                      <td className="py-3.5 px-4 font-medium text-brand-charcoal">
                        {item.description_snapshot}
                      </td>
                      <td className="py-3.5 px-4 text-center text-gray-400 font-mono text-[11px]">
                        {item.sku_snapshot || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-center font-semibold">
                        {parseFloat(item.quantity)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-gray-600">
                        {formatNaira(item.unit_price)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-brand-charcoal">
                        {formatNaira(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start pt-4 border-t gap-8">
              <div className="text-xs text-gray-500 space-y-1 max-w-sm">
                <div className="font-semibold text-brand-charcoal uppercase tracking-wider text-[10px]">
                  Invoice Notes & Terms:
                </div>
                <p className="leading-relaxed">
                  {invoice.terms || "All payments must be verified before dispatch. Bank transfers take 5-30 minutes for automated ledger reconciliation."}
                </p>
              </div>

              {/* Financial Calculation Ledger */}
              <div className="w-full sm:w-72 space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-brand-charcoal">{formatNaira(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery & Dispatch:</span>
                  <span className="font-semibold text-brand-charcoal">{formatNaira(invoice.delivery_fee)}</span>
                </div>
                {parseFloat(invoice.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount:</span>
                    <span>-{formatNaira(invoice.discount_amount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t flex justify-between font-bold text-sm text-brand-charcoal">
                  <span>Total Amount:</span>
                  <span className="text-brand-emerald-800">{formatNaira(invoice.total_amount)}</span>
                </div>
                <div className="flex justify-between font-semibold text-emerald-800">
                  <span>Amount Paid:</span>
                  <span>{formatNaira(invoice.amount_paid)}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-brand-cream border border-brand-gold/40 flex justify-between font-bold text-sm text-brand-charcoal">
                  <span>Balance Due:</span>
                  <span className="text-rose-700">{formatNaira(invoice.balance_due)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Action Section (If Balance Remains) */}
        {!isFullyPaid ? (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-8 space-y-6 mb-12">
            <div className="flex items-center space-x-3 border-b pb-4">
              <div className="p-2 bg-brand-emerald-50 text-brand-emerald-700 rounded-lg">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-brand-charcoal">
                  Settle Outstanding Balance ({formatNaira(invoice.balance_due)})
                </h3>
                <p className="text-xs text-gray-500">
                  Choose your preferred payment method to complete this invoice.
                </p>
              </div>
            </div>

            {/* Payment Method Switcher */}
            <div className="flex flex-wrap gap-4 border-b" role="tablist" aria-label="Payment method">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "bank"}
                onClick={() => setActiveTab("bank")}
                className={`pb-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
                  activeTab === "bank"
                    ? "border-brand-emerald-600 text-brand-emerald-700"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                1. Direct Bank Transfer & Proof Submission
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "paystack"}
                onClick={() => setActiveTab("paystack")}
                className={`pb-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
                  activeTab === "paystack"
                    ? "border-brand-emerald-600 text-brand-emerald-700"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                2. Instant Online Paystack
              </button>
            </div>

            {/* TAB 1: Bank Transfer Instructions & Form */}
            {activeTab === "bank" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Bank Details Box */}
                  <div className="p-6 bg-brand-cream/80 rounded-xl border border-brand-gold/40 space-y-3">
                    <div className="flex items-center space-x-2 text-brand-emerald-800 font-semibold text-xs uppercase tracking-wider">
                      <Building className="w-4 h-4" />
                      <span>Corporate Bank Account</span>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-700 font-mono">
                      <div>
                        <span className="text-gray-500">Bank Name:</span> <strong>{bankDetails.bank_name}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Account Name:</span> <strong>{bankDetails.account_name}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Account Number:</span>{" "}
                        <strong className="text-base font-bold text-brand-emerald-900">{bankDetails.account_number}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Transfer Narration:</span>{" "}
                        <strong className="text-brand-emerald-700">{invoice.invoice_number}</strong>
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-500 leading-relaxed pt-2 border-t border-brand-gold/20">
                      * Please ensure you enter the invoice number <strong>{invoice.invoice_number}</strong> as the transfer description or narration so your payment is automatically mapped.
                    </p>
                  </div>

                  {/* Submission Form */}
                  <form onSubmit={handleBankTransferSubmit} className="space-y-4">
                    <h4 className="font-semibold text-xs uppercase tracking-wider text-brand-charcoal">
                      Submit Your Transfer Details for Verification
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label htmlFor="bank-amount" className="block text-[11px] text-gray-600 font-medium mb-1">
                          Amount Transferred (₦) *
                        </label>
                        <input
                          id="bank-amount"
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          required
                          value={data.amount_submitted}
                          onChange={(e) => setData("amount_submitted", e.target.value)}
                          className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500 tabular-nums"
                        />
                      </div>

                      <div>
                        <label htmlFor="bank-transfer-date" className="block text-[11px] text-gray-600 font-medium mb-1">
                          Transfer Date *
                        </label>
                        <input
                          id="bank-transfer-date"
                          type="date"
                          required
                          value={data.transfer_date}
                          onChange={(e) => setData("transfer_date", e.target.value)}
                          className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-gray-600 font-medium mb-1">
                          Sender Account Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={data.sender_name}
                          onChange={(e) => setData("sender_name", e.target.value)}
                          placeholder="e.g. Chief Babatunde Adeleke"
                          className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-gray-600 font-medium mb-1">
                          Session Reference / Transaction ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={data.session_reference}
                          onChange={(e) => setData("session_reference", e.target.value)}
                          placeholder="e.g. 00001324082218320491823901"
                          className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-gray-600 font-medium mb-1">
                          Upload Payment Receipt / Screenshot (Optional)
                        </label>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => setData("proof_file", e.target.files ? e.target.files[0] : null)}
                          className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-emerald-50 file:text-brand-emerald-700 hover:file:bg-brand-emerald-100"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={processing}
                      variant="gold"
                      size="sm"
                      className="w-full uppercase text-xs tracking-wider font-semibold shadow"
                    >
                      {processing ? "Submitting..." : "Submit Payment for Verification"}
                    </Button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 2: Paystack Gateway */}
            {activeTab === "paystack" && (
              <div className="p-8 text-center space-y-4 bg-gray-50 rounded-xl">
                <CreditCard className="w-12 h-12 text-brand-emerald-700 mx-auto" />
                <h4 className="font-serif text-lg text-brand-charcoal font-medium">
                  Instant Online Payment via Paystack
                </h4>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Pay securely using your Nigerian ATM card (Mastercard, Visa, Verve), Bank Transfer (USSD), or Apple Pay. Your receipt is generated immediately upon payment.
                </p>

                <div className="pt-2">
                  <Button
                    asChild
                    variant="gold"
                    size="lg"
                    className="uppercase text-xs tracking-wider font-semibold shadow-md"
                  >
                    <a href={`/paystack/initialize/${invoice.uuid}`}>
                      Pay {formatNaira(invoice.balance_due)} with Paystack &rarr;
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* When Fully Paid: Official Receipt Available */
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center space-y-4 mb-12">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto gc-paid-badge">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-serif font-bold text-emerald-900">
              Invoice Fully Paid & Settled
            </h3>
            <p className="text-xs text-emerald-700 max-w-md mx-auto">
              All financial requirements for this order have been satisfied. Thank you for choosing Glows Collections.
            </p>
          </div>
        )}

        {/* Verified Receipts & Payment Ledger */}
        {invoice.receipts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-4 mb-12">
            <div className="flex items-center space-x-2">
              <Receipt className="w-5 h-5 text-brand-gold" />
              <h3 className="font-serif text-lg font-semibold text-brand-charcoal">
                Official Payment Receipts
              </h3>
            </div>

            <div className="divide-y divide-gray-100 text-xs">
              {invoice.receipts.map((rec) => (
                <div key={rec.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-brand-charcoal [overflow-wrap:anywhere]">
                      {rec.receipt_number}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Issued on {new Date(rec.issued_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end space-x-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="font-bold text-emerald-700 text-sm tabular-nums">
                        {formatNaira(rec.amount_received)}
                      </div>
                      <div className="text-[10px] text-gray-500 tabular-nums">
                        Balance Remaining: {formatNaira(rec.balance_remaining)}
                      </div>
                    </div>
                    <a
                      href={`/receipts/${rec.receipt_number}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1.5 rounded-lg border border-brand-emerald-700 text-brand-emerald-700 hover:bg-brand-emerald-50 text-[11px] font-semibold transition"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" />
                      PDF Receipt
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
