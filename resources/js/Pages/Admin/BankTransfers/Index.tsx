import React, { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  Building,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  FileText,
} from "lucide-react";

interface Submission {
  id: number;
  invoice_id: number | null;
  pending_checkout_id?: number | null;
  amount_submitted: string;
  transfer_date: string;
  sender_name: string;
  bank_name: string | null;
  session_reference: string;
  proof_file_path: string | null;
  verification_status: "submitted" | "under_review" | "verified" | "rejected";
  rejection_reason: string | null;
  invoice?: {
    id: number;
    uuid: string;
    invoice_number: string;
    customer_name: string;
    balance_due: string;
  } | null;
  pending_checkout?: {
    id: number;
    uuid: string;
    reference: string;
    customer_name: string;
    customer_email: string;
    total_amount: string;
    status: string;
  } | null;
}

interface BankTransfersIndexProps {
  submissions: {
    data: Submission[];
    links: any[];
    total: number;
  };
  currentStatus: string;
}

export default function BankTransfersIndex({
  submissions,
  currentStatus,
}: BankTransfersIndexProps) {
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);

  // Verification form
  const verifyForm = useForm({
    amount_accepted: "",
    notes: "",
  });

  // Rejection form
  const rejectForm = useForm({
    rejection_reason: "",
  });

  const openVerifyModal = (sub: Submission) => {
    setVerifyingId(sub.id);
    verifyForm.setData({
      amount_accepted: sub.amount_submitted,
      notes: `Verified against Zenith Bank statement for ${sub.sender_name}.`,
    });
  };

  const handleConfirmVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingId) return;

    verifyForm.post(`/admin/bank-transfers/${verifyingId}/verify`, {
      onSuccess: () => setVerifyingId(null),
    });
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;

    rejectForm.post(`/admin/bank-transfers/${rejectingId}/reject`, {
      onSuccess: () => setRejectingId(null),
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge variant="success">Verified</Badge>;
      case "submitted":
        return <Badge variant="secondary">Pending Review</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <AdminLayout title="Manual Bank Transfer Verification Queue">
      <Head title="Bank Transfer Queue — Glows Collections" />

      <div className="space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex space-x-2 border-b pb-4 text-xs">
          {[
            { label: "Pending Verification", value: "submitted" },
            { label: "Verified Collections", value: "verified" },
            { label: "Rejected Submissions", value: "rejected" },
            { label: "All Submissions", value: "all" },
          ].map((tab) => (
            <Link
              key={tab.value}
              href={`/admin/bank-transfers?status=${tab.value}`}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                currentStatus === tab.value
                  ? "bg-brand-emerald-800 text-white font-semibold"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {/* Verification Submissions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-brand-emerald-900 text-white uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-4">Invoice / Pre-Order</th>
                  <th className="py-3 px-4">Sender Details</th>
                  <th className="py-3 px-4">Session Reference</th>
                  <th className="py-3 px-4">Transfer Date</th>
                  <th className="py-3 px-4 text-right">Amount Submitted</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {submissions.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      No transfer submissions found in this status.
                    </td>
                  </tr>
                ) : (
                  submissions.data.map((sub) => (
                    <tr key={sub.id} className="hover:bg-gray-50/50">
                      <td className="py-3.5 px-4">
                        {sub.invoice ? (
                          <>
                            <Link
                              href={`/invoices/${sub.invoice.uuid}`}
                              className="font-mono font-bold text-brand-emerald-800 hover:underline"
                            >
                              {sub.invoice.invoice_number}
                            </Link>
                            <div className="text-[11px] text-gray-400">
                              Due: {formatNaira(sub.invoice.balance_due || 0)}
                            </div>
                          </>
                        ) : sub.pending_checkout ? (
                          <>
                            <div className="font-mono font-bold text-amber-800">
                              {sub.pending_checkout.reference}
                            </div>
                            <div className="text-[11px] text-gray-500">
                              Pre-Order &bull; {sub.pending_checkout.customer_name}
                            </div>
                            <div className="text-[11px] text-gray-400">
                              Total: {formatNaira(sub.pending_checkout.total_amount)}
                            </div>
                          </>
                        ) : (
                          <span className="text-gray-400 italic">Pre-Order</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-brand-charcoal">{sub.sender_name}</div>
                        <div className="text-[11px] text-gray-400">
                          {sub.bank_name || "Bank not specified"}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-gray-700">
                        {sub.session_reference}
                      </td>

                      <td className="py-3.5 px-4 text-gray-500">
                        {new Date(sub.transfer_date).toLocaleDateString("en-NG")}
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-brand-charcoal text-sm">
                        {formatNaira(sub.amount_submitted)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {getStatusBadge(sub.verification_status)}
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-2">
                        {sub.verification_status === "submitted" ? (
                          <>
                            <Button
                              onClick={() => openVerifyModal(sub)}
                              variant="gold"
                              size="sm"
                              className="text-[11px] h-7 px-3 uppercase tracking-wider font-semibold"
                            >
                              Verify
                            </Button>
                            <Button
                              onClick={() => setRejectingId(sub.id)}
                              variant="destructive"
                              size="sm"
                              className="text-[11px] h-7 px-2"
                            >
                              Reject
                            </Button>
                          </>
                        ) : (
                          <span className="text-[11px] text-gray-400 italic">
                            Reviewed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification Modal */}
        {verifyingId && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center space-x-2 text-brand-emerald-800">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-serif text-lg font-bold text-brand-charcoal">
                  Confirm Payment Verification
                </h3>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Critical control: Confirm that the funds have cleared into the company's bank account before accepting.
              </p>

              <form onSubmit={handleConfirmVerify} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Accepted Amount (₦) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={verifyForm.data.amount_accepted}
                    onChange={(e) => verifyForm.setData("amount_accepted", e.target.value)}
                    className="w-full text-sm font-bold rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Internal Verification Notes
                  </label>
                  <textarea
                    rows={2}
                    value={verifyForm.data.notes}
                    onChange={(e) => verifyForm.setData("notes", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVerifyingId(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="gold"
                    size="sm"
                    disabled={verifyForm.processing}
                    className="font-semibold"
                  >
                    {verifyForm.processing ? "Recording..." : "Accept & Issue Receipt"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Rejection Modal */}
        {rejectingId && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center space-x-2 text-rose-600">
                <XCircle className="w-5 h-5" />
                <h3 className="font-serif text-lg font-bold text-brand-charcoal">
                  Reject Transfer Submission
                </h3>
              </div>

              <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Transaction reference not found on bank statement. Amount mismatch."
                    value={rejectForm.data.rejection_reason}
                    onChange={(e) => rejectForm.setData("rejection_reason", e.target.value)}
                    className="w-full text-xs rounded-md border-gray-300 focus:border-rose-500 focus:ring-rose-500"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRejectingId(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="destructive"
                    size="sm"
                    disabled={rejectForm.processing}
                  >
                    {rejectForm.processing ? "Rejecting..." : "Confirm Rejection"}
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
