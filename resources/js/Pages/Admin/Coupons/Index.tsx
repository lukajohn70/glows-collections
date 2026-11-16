import React, { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { formatNaira } from "@/lib/utils";
import {
  Ticket,
  Plus,
  Percent,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  Trash2,
  X,
  TrendingUp,
  Tag,
  AlertCircle,
} from "lucide-react";

interface CouponItem {
  id: number;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: string;
  min_spend: string;
  max_discount: string | null;
  usage_limit: number | null;
  usage_count: number;
  usages_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

interface CouponsIndexProps extends PageProps {
  coupons: {
    data: CouponItem[];
    current_page: number;
    last_page: number;
    total: number;
  };
  metrics: {
    total_active: number;
    total_redemptions: number;
    total_discount_disbursed: number;
  };
}

export default function CouponsIndex({ coupons, metrics }: CouponsIndexProps) {
  const { flash } = usePage<CouponsIndexProps>().props;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discount_type: "percentage" as "percentage" | "fixed",
    discount_value: "",
    min_spend: "",
    max_discount: "",
    usage_limit: "",
    expires_at: "",
    is_active: true,
  });

  const handleOpenCreate = () => {
    setFormData({
      code: "",
      description: "",
      discount_type: "percentage",
      discount_value: "",
      min_spend: "",
      max_discount: "",
      usage_limit: "",
      expires_at: "",
      is_active: true,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    router.post("/admin/coupons", formData, {
      preserveScroll: true,
      onSuccess: () => {
        setIsModalOpen(false);
        setSubmitting(false);
      },
      onError: (errs) => {
        setErrors(errs);
        setSubmitting(false);
      },
    });
  };

  const handleToggleStatus = (coupon: CouponItem) => {
    router.patch(`/admin/coupons/${coupon.id}/toggle-status`, {}, {
      preserveScroll: true,
    });
  };

  const handleDelete = (coupon: CouponItem) => {
    if (confirm(`Are you sure you want to delete coupon '${coupon.code}'?`)) {
      router.delete(`/admin/coupons/${coupon.id}`, {
        preserveScroll: true,
      });
    }
  };

  return (
    <AdminLayout>
      <Head title="Marketing Coupons & Discounts — Admin" />

      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
              <Ticket className="w-4 h-4 text-brand-gold" />
              <span>Marketing Engine</span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-brand-charcoal">
              Coupons & Promotional Discounts
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Configure promotional codes, seasonal discount campaigns, and minimum purchase thresholds for storefront checkout.
            </p>
          </div>

          <Button
            onClick={handleOpenCreate}
            variant="gold"
            size="sm"
            className="uppercase tracking-wider text-xs font-semibold shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create Coupon</span>
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
                Active Promotions
              </span>
              <div className="text-2xl font-serif font-bold text-brand-emerald-800 mt-1">
                {metrics.total_active}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Tag className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
                Total Redemptions
              </span>
              <div className="text-2xl font-serif font-bold text-brand-charcoal mt-1">
                {metrics.total_redemptions.toLocaleString()}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
                Total Discounts Granted
              </span>
              <div className="text-2xl font-serif font-bold text-brand-gold-700 mt-1">
                {formatNaira(metrics.total_discount_disbursed)}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <Percent className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Coupons Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-serif font-bold text-brand-charcoal text-sm">
              All Coupons ({coupons.total})
            </h3>
          </div>

          {coupons.data.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-xs">
              <Ticket className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <span>No coupons created yet. Click "Create Coupon" to launch your first promotional code.</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase text-[10px] tracking-wider text-left bg-gray-50/50">
                    <th className="py-3 px-4">Coupon Code</th>
                    <th className="py-3 px-4">Discount</th>
                    <th className="py-3 px-4">Conditions</th>
                    <th className="py-3 px-4">Redemptions</th>
                    <th className="py-3 px-4">Expires</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {coupons.data.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/60">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-xs bg-brand-emerald-50 text-brand-emerald-900 border border-brand-emerald-200 px-2 py-0.5 rounded">
                          {c.code}
                        </span>
                        {c.description && (
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            {c.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold text-brand-charcoal">
                        {c.discount_type === "percentage" ? (
                          <span>{parseFloat(c.discount_value)}% Off</span>
                        ) : (
                          <span>{formatNaira(parseFloat(c.discount_value))} Off</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {parseFloat(c.min_spend) > 0 && (
                          <div>Min Spend: {formatNaira(parseFloat(c.min_spend))}</div>
                        )}
                        {c.max_discount && (
                          <div className="text-[10px] text-gray-400">
                            Max Cap: {formatNaira(parseFloat(c.max_discount))}
                          </div>
                        )}
                        {parseFloat(c.min_spend) === 0 && !c.max_discount && <span>No restrictions</span>}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        <span className="font-semibold text-brand-charcoal">{c.usage_count || c.usages_count || 0}</span>
                        {c.usage_limit && <span className="text-gray-400"> / {c.usage_limit}</span>}
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {c.expires_at ? (
                          <span className={new Date(c.expires_at) < new Date() ? "text-rose-600 font-semibold" : ""}>
                            {new Date(c.expires_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                          </span>
                        ) : (
                          <span className="text-gray-400">No Expiry</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {c.is_active ? (
                          <span className="inline-flex items-center text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          onClick={() => handleToggleStatus(c)}
                          className={`text-xs px-2 py-1 rounded border transition font-medium ${
                            c.is_active
                              ? "text-gray-600 hover:bg-gray-100 border-gray-200"
                              : "text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                          }`}
                        >
                          {c.is_active ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          className="p-1 text-gray-400 hover:text-rose-600 transition"
                          title="Delete Coupon"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 my-8 relative border border-gray-100">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
                <Ticket className="w-4 h-4 text-brand-gold" />
                <span>New Promotion</span>
              </div>
              <h3 className="text-xl font-serif font-bold text-brand-charcoal">
                Create Promotional Coupon
              </h3>
            </div>

            {Object.keys(errors).length > 0 && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg space-y-0.5">
                {Object.values(errors).map((err, idx) => (
                  <div key={idx}>• {err}</div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WELCOME10, AREWA50K"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full text-xs uppercase font-mono font-bold rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Description / Campaign Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10% Welcome discount for new clientele"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Discount Type *
                  </label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value as any })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder={formData.discount_type === "percentage" ? "e.g. 15 for 15%" : "e.g. 5000"}
                    value={formData.discount_value}
                    onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Minimum Order Spend (₦)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 25000"
                    value={formData.min_spend}
                    onChange={(e) => setFormData({ ...formData, min_spend: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                {formData.discount_type === "percentage" && (
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Max Discount Cap (₦)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 20000"
                      value={formData.max_discount}
                      onChange={(e) => setFormData({ ...formData, max_discount: e.target.value })}
                      className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Total Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited if empty"
                    value={formData.usage_limit}
                    onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                    className="w-full text-xs rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="gold"
                  size="sm"
                  disabled={submitting}
                  className="uppercase tracking-wider text-xs font-semibold"
                >
                  {submitting ? "Creating..." : "Launch Coupon"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
