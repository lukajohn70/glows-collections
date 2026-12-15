import React, { useState } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  Building,
  Check,
  Clock,
  Copy,
  CreditCard,
  ShieldCheck,
  Upload,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
} from "lucide-react";

interface CartSnapshotItem {
  key?: string;
  name: string;
  size: string | null;
  color: string | null;
  sku?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface TransferSubmission {
  id: number;
  amount_submitted: string;
  transfer_date: string;
  sender_name: string;
  bank_name: string | null;
  session_reference: string;
  verification_status: "submitted" | "under_review" | "verified" | "rejected";
  rejection_reason: string | null;
  created_at?: string;
}

interface PendingCheckout {
  id: number;
  uuid: string;
  reference: string;
  payment_method: "paystack" | "bank_transfer";
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_state: string;
  delivery_city: string;
  delivery_address: string;
  subtotal: string;
  coupon_code: string | null;
  discount_amount: string;
  delivery_fee: string;
  total_amount: string;
  status: "awaiting_payment" | "pending_verification" | "completed" | "rejected" | "expired";
  cart_snapshot: {
    items?: CartSnapshotItem[];
  };
  bank_transfer_submissions: TransferSubmission[];
}

interface BankDetails {
  bank_name: string;
  account_name: string;
  account_number: string;
  sort_code: string;
  instructions: string;
}

interface Props {
  pendingCheckout: PendingCheckout;
  bankDetails: BankDetails;
}

export default function CheckoutPayment({ pendingCheckout, bankDetails }: Props) {
  const { flash } = usePage().props as {
    flash?: { success?: string; error?: string };
  };

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const items = pendingCheckout.cart_snapshot?.items || [];
  const submissions = pendingCheckout.bank_transfer_submissions || [];
  const latestSubmission = submissions[0];
  const hasSubmittedPending = submissions.some(
    (s) => s.verification_status === "submitted" || s.verification_status === "under_review"
  );

  const todayStr = new Date().toISOString().split("T")[0];

  const { data, setData, post, processing, errors } = useForm({
    amount_submitted: String(Number(pendingCheckout.total_amount)),
    transfer_date: todayStr,
    sender_name: pendingCheckout.customer_name || "",
    bank_name: "",
    session_reference: "",
    proof_file: null as File | null,
  });

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(`/checkout/payment/${pendingCheckout.uuid}/bank-transfer`, {
      forceFormData: true,
    });
  };

  const getStatusBadge = () => {
    if (hasSubmittedPending) {
      return <Badge variant="secondary">Transfer Under Review</Badge>;
    }
    if (pendingCheckout.status === "rejected" || latestSubmission?.verification_status === "rejected") {
      return <Badge variant="destructive">Transfer Rejected — Retry Required</Badge>;
    }
    return <Badge variant="outline">Awaiting Payment Before Order</Badge>;
  };

  return (
    <StorefrontLayout>
      <Head title={`Complete Payment ${pendingCheckout.reference} — Glows Collections`} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="mb-6">
          <Link
            href="/checkout"
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-brand-emerald-800"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Back to Checkout Details
          </Link>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-serif text-brand-charcoal">
                Complete Payment First
              </h1>
              {getStatusBadge()}
            </div>
            <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">
              Payment Reference:{" "}
              <span className="font-mono font-semibold text-brand-charcoal">
                {pendingCheckout.reference}
              </span>{" "}
              &bull; Your official order, invoice, and stock reservation are finalized immediately after payment is confirmed.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-[11px] uppercase tracking-wider text-gray-400">
              Total Payable
            </div>
            <div className="text-2xl font-bold text-brand-emerald-900 tabular-nums">
              {formatNaira(pendingCheckout.total_amount)}
            </div>
          </div>
        </div>

        {/* Flash Messages */}
        {flash?.success && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>{flash.success}</span>
          </div>
        )}
        {flash?.error && (
          <div className="mb-6 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <span>{flash.error}</span>
          </div>
        )}

        {/* Pending Verification Banner */}
        {hasSubmittedPending && (
          <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start space-x-3 text-xs text-amber-900">
            <Clock className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <div className="font-semibold text-sm text-amber-950">
                Bank Transfer Proof Submitted — Pending Finance Verification
              </div>
              <p className="leading-relaxed">
                Our finance team is reviewing your bank transfer. As soon as your transfer clears, your order will be confirmed, items deducted from stock, and your official invoice &amp; receipt emailed to{" "}
                <strong className="font-medium">{pendingCheckout.customer_email}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Rejected Banner */}
        {!hasSubmittedPending && latestSubmission?.verification_status === "rejected" && (
          <div className="mb-8 bg-rose-50 border border-rose-200 rounded-xl p-5 flex items-start space-x-3 text-xs text-rose-900">
            <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <div className="font-semibold text-sm text-rose-950">
                Previous Transfer Submission Could Not Be Verified
              </div>
              <p>
                Reason:{" "}
                <strong>{latestSubmission.rejection_reason || "Verification declined."}</strong>{" "}
                Please submit updated transfer details below or pay instantly via Paystack.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Corporate Bank Account & Proof Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Corporate Bank Account Card */}
            <div className="bg-brand-cream border border-brand-gold/30 rounded-xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-emerald-900">
                <Building className="w-5 h-5 text-brand-gold-700" />
                <h2 className="font-serif text-lg font-medium">
                  Step 1: Transfer Exactly {formatNaira(pendingCheckout.total_amount)}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white rounded-lg p-4 border border-brand-gold/20 text-xs">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400">
                    Bank Name
                  </div>
                  <div className="font-semibold text-brand-charcoal mt-0.5">
                    {bankDetails.bank_name}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400">
                    Account Name
                  </div>
                  <div className="font-semibold text-brand-charcoal mt-0.5 [overflow-wrap:anywhere]">
                    {bankDetails.account_name}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400">
                    Account Number
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono font-bold text-base text-brand-emerald-900 tabular-nums">
                      {bankDetails.account_number}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("account", bankDetails.account_number)}
                      className="inline-flex items-center px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-[11px] font-medium text-gray-700"
                    >
                      {copiedField === "account" ? (
                        <>
                          <Check className="w-3 h-3 mr-1 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400">
                    Narration / Reference
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono font-semibold text-brand-charcoal break-all">
                      {pendingCheckout.reference}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("ref", pendingCheckout.reference)}
                      className="inline-flex items-center px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-[11px] font-medium text-gray-700 shrink-0"
                    >
                      {copiedField === "ref" ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-600 leading-relaxed">
                {bankDetails.instructions}
              </p>
            </div>

            {/* Bank Transfer Proof Form */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                Step 2: Submit Your Transfer Proof
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="transfer-amount"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Amount Transferred (₦) *
                    </label>
                    <input
                      id="transfer-amount"
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      required
                      value={data.amount_submitted}
                      onChange={(e) => setData("amount_submitted", e.target.value)}
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500 tabular-nums"
                    />
                    {errors.amount_submitted && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.amount_submitted}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="transfer-date"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Transfer Date *
                    </label>
                    <input
                      id="transfer-date"
                      type="date"
                      required
                      value={data.transfer_date}
                      onChange={(e) => setData("transfer_date", e.target.value)}
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.transfer_date && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.transfer_date}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sender-name"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Sender Account Name *
                    </label>
                    <input
                      id="sender-name"
                      type="text"
                      required
                      value={data.sender_name}
                      onChange={(e) => setData("sender_name", e.target.value)}
                      placeholder="Name shown on your bank app"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.sender_name && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.sender_name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sender-bank"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Sending Bank (Optional)
                    </label>
                    <input
                      id="sender-bank"
                      type="text"
                      value={data.bank_name}
                      onChange={(e) => setData("bank_name", e.target.value)}
                      placeholder="e.g. GTBank, Access Bank, Kuda"
                      className="w-full text-base sm:text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.bank_name && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.bank_name}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="session-reference"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      NIP Session ID / Transfer Reference *
                    </label>
                    <input
                      id="session-reference"
                      type="text"
                      required
                      value={data.session_reference}
                      onChange={(e) => setData("session_reference", e.target.value)}
                      placeholder="e.g. 0000132612151234567890"
                      className="w-full text-base sm:text-xs font-mono rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                    {errors.session_reference && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.session_reference}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="proof-file"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Upload Payment Receipt / Screenshot (Optional: JPG, PNG, PDF up to 5MB)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="proof-file"
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) =>
                          setData("proof_file", e.target.files?.[0] || null)
                        }
                        className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-emerald-50 file:text-brand-emerald-800 hover:file:bg-brand-emerald-100"
                      />
                    </div>
                    {errors.proof_file && (
                      <p className="text-[11px] text-rose-600 mt-1">{errors.proof_file}</p>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={processing}
                  variant="gold"
                  size="lg"
                  className="w-full uppercase text-xs tracking-wider font-semibold shadow-md"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  <span>
                    {processing
                      ? "Submitting Proof..."
                      : "Submit Transfer Proof & Queue Verification"}
                  </span>
                </Button>
              </form>
            </div>
          </div>

          {/* Right Column: Instant Paystack Alternative & Summary */}
          <div className="lg:col-span-5 space-y-6">
            {/* Paystack Instant Option */}
            <div className="bg-white rounded-xl shadow-sm border border-brand-emerald-200 p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-emerald-900">
                <CreditCard className="w-5 h-5 text-brand-emerald-700" />
                <h3 className="font-serif text-lg font-medium">
                  Want Instant Order Confirmation?
                </h3>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Pay immediately with Card, USSD, or Paystack Transfer to bypass manual bank review and finalize your order &amp; receipt right away.
              </p>
              <Button
                asChild
                variant="emerald"
                size="lg"
                className="w-full uppercase text-xs tracking-wider font-semibold"
              >
                <a href={`/paystack/checkout/${pendingCheckout.uuid}`}>
                  Pay Instantly via Paystack ({formatNaira(pendingCheckout.total_amount)})
                </a>
              </Button>
            </div>

            {/* Order Summary Snapshot */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h3 className="font-serif text-lg font-medium text-brand-charcoal border-b pb-3">
                Pending Bag Summary
              </h3>

              <div className="divide-y divide-gray-100 text-xs max-h-60 overflow-y-auto overscroll-contain">
                {items.map((item, idx) => (
                  <div
                    key={item.key || `${item.name}-${idx}`}
                    className="py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-brand-charcoal break-words">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        Qty: {item.quantity}
                        {item.size ? ` • Size: ${item.size}` : ""}
                        {item.color ? ` • ${item.color}` : ""}
                      </div>
                    </div>
                    <div className="font-semibold text-brand-charcoal tabular-nums shrink-0">
                      {formatNaira(item.total_price)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatNaira(pendingCheckout.subtotal)}</span>
                </div>
                {Number(pendingCheckout.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Discount{pendingCheckout.coupon_code ? ` (${pendingCheckout.coupon_code})` : ""}
                    </span>
                    <span className="tabular-nums">
                      -{formatNaira(pendingCheckout.discount_amount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Delivery ({pendingCheckout.delivery_state})</span>
                  <span className="tabular-nums">
                    {formatNaira(pendingCheckout.delivery_fee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-brand-emerald-950 border-t pt-2">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatNaira(pendingCheckout.total_amount)}</span>
                </div>
              </div>

              <div className="pt-2 border-t text-[11px] text-gray-400 flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>
                  Delivering to: {pendingCheckout.delivery_address}, {pendingCheckout.delivery_city},{" "}
                  {pendingCheckout.delivery_state}
                </span>
              </div>
            </div>

            {/* Submissions History */}
            {submissions.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-3">
                <h3 className="font-serif text-base font-medium text-brand-charcoal border-b pb-2">
                  Submitted Transfer Proofs
                </h3>
                <div className="space-y-3 text-xs">
                  {submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 rounded-lg bg-gray-50 border border-gray-100 space-y-1 [overflow-wrap:anywhere]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-brand-charcoal tabular-nums">
                          {formatNaira(sub.amount_submitted)}
                        </span>
                        <Badge
                          variant={
                            sub.verification_status === "verified"
                              ? "success"
                              : sub.verification_status === "rejected"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {sub.verification_status}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        Ref: {sub.session_reference}
                      </div>
                      {sub.rejection_reason && (
                        <div className="text-[11px] text-rose-600">
                          Note: {sub.rejection_reason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
