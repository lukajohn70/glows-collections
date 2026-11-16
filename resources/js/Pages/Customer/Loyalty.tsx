import React, { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import CustomerLayout from "@/Layouts/CustomerLayout";
import { Button } from "@/Components/ui/button";
import { formatNaira } from "@/lib/utils";
import {
  Crown,
  Sparkles,
  Gift,
  Share2,
  Copy,
  Check,
  TrendingUp,
  ShieldCheck,
  Award,
  ArrowRight,
  Clock,
  AlertCircle,
} from "lucide-react";

interface LoyaltyAccount {
  id: number;
  tier: "bronze" | "silver" | "gold" | "kaduna_vip";
  tier_label: string;
  points_balance: number;
  lifetime_spend: number;
  referral_code: string;
  monetary_value: number;
  multiplier: number;
  perk_discount_percent: number;
}

interface NextTier {
  name: string;
  target: number;
  perk: string;
  progress_percent: number;
}

interface LoyaltyTransaction {
  id: number;
  points_change: number;
  type: string;
  description: string;
  reference_id: string | null;
  created_at: string;
}

interface LoyaltyPageProps extends PageProps {
  account: LoyaltyAccount;
  nextTier: NextTier | null;
  transactions: LoyaltyTransaction[];
}

export default function Loyalty({ account, nextTier, transactions }: LoyaltyPageProps) {
  const { flash, errors } = usePage<LoyaltyPageProps>().props;
  const [copied, setCopied] = useState(false);
  const [referralInput, setReferralInput] = useState("");
  const [submittingReferral, setSubmittingReferral] = useState(false);

  const referralUrl = typeof window !== "undefined"
    ? `${window.location.origin}/register?ref=${account.referral_code}`
    : `https://glowscollections.com/register?ref=${account.referral_code}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(account.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleApplyReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralInput.trim()) return;

    setSubmittingReferral(true);
    router.post(
      "/customer/loyalty/referral",
      { referral_code: referralInput.trim() },
      {
        preserveScroll: true,
        onSuccess: () => {
          setReferralInput("");
          setSubmittingReferral(false);
        },
        onError: () => setSubmittingReferral(false),
      }
    );
  };

  const tierTheme = {
    kaduna_vip: {
      bg: "bg-gradient-to-r from-gray-900 via-brand-emerald-950 to-gray-900",
      border: "border-brand-gold",
      accent: "text-brand-gold",
      badge: "bg-brand-gold text-brand-charcoal",
    },
    gold: {
      bg: "bg-gradient-to-r from-amber-900/90 via-amber-800 to-yellow-900",
      border: "border-amber-400",
      accent: "text-amber-300",
      badge: "bg-amber-400 text-amber-950",
    },
    silver: {
      bg: "bg-gradient-to-r from-slate-800 via-gray-700 to-slate-800",
      border: "border-slate-300",
      accent: "text-slate-200",
      badge: "bg-slate-200 text-slate-900",
    },
    bronze: {
      bg: "bg-gradient-to-r from-stone-800 via-stone-700 to-stone-800",
      border: "border-amber-700/50",
      accent: "text-amber-200",
      badge: "bg-amber-700 text-white",
    },
  }[account.tier];

  return (
    <CustomerLayout>
      <Head title="VIP Loyalty & Sovereign Rewards — Glows Collections" />

      {/* Header Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
            <Crown className="w-4 h-4 text-brand-gold" />
            <span>Glows Sovereign Circle</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-brand-charcoal">
            VIP Loyalty & Rewards
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xl">
            Earn reward points on every haute couture order, enjoy exclusive Kaduna atelier discounts, and unlock personalized concierge tailoring perks.
          </p>
        </div>
      </div>

      {/* Tier Card & Balance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Tier Status Card */}
        <div className={`md:col-span-7 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg border ${tierTheme.bg} ${tierTheme.border}`}>
          <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full ${tierTheme.badge}`}>
                  {account.tier_label}
                </span>
                <Crown className={`w-6 h-6 ${tierTheme.accent}`} />
              </div>
              <div className="mt-4">
                <span className="text-xs uppercase tracking-wider text-gray-300">Current Tier Privileges</span>
                <div className="text-xl sm:text-2xl font-serif font-bold mt-1 text-white">
                  {account.multiplier}x Points Earn Multiplier
                </div>
                {account.perk_discount_percent > 0 && (
                  <div className="text-xs text-brand-gold-300 mt-1 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1" />
                    <span>+{account.perk_discount_percent}% VIP Discount on All Orders</span>
                  </div>
                )}
              </div>
            </div>

            {/* Next Tier Progression */}
            {nextTier ? (
              <div className="pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-300">Progress to {nextTier.name}:</span>
                  <span className="font-mono font-bold text-brand-gold-300">{nextTier.progress_percent}%</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-brand-gold h-full rounded-full transition-all duration-500"
                    style={{ width: `${nextTier.progress_percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span>Spend: {formatNaira(account.lifetime_spend)}</span>
                  <span>Target: {formatNaira(nextTier.target)}</span>
                </div>
              </div>
            ) : (
              <div className="pt-4 border-t border-white/10 flex items-center space-x-2 text-xs text-brand-gold-300">
                <Crown className="w-4 h-4 text-brand-gold" />
                <span>You have attained our highest tier: Kaduna VIP Sovereign.</span>
              </div>
            )}
          </div>
        </div>

        {/* Points & Store Credit Card */}
        <div className="md:col-span-5 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-semibold text-gray-400 tracking-wider">
                Available Reward Points
              </span>
              <Gift className="w-5 h-5 text-brand-gold" />
            </div>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl sm:text-4xl font-serif font-bold text-brand-emerald-800">
                {account.points_balance.toLocaleString()}
              </span>
              <span className="text-xs uppercase font-semibold text-gray-400">pts</span>
            </div>
            <div className="mt-2 text-xs text-gray-600 bg-[#FAF8F5] p-3 rounded-xl border border-gray-100">
              <span className="font-semibold text-brand-charcoal">Redeemable Store Credit:</span>{" "}
              <span className="font-bold text-brand-emerald-800 font-mono">
                {formatNaira(account.monetary_value)}
              </span>
              <div className="text-[10px] text-gray-400 mt-0.5">
                Apply directly on your shopping bag or checkout page (100 pts = ₦1,000).
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <Button asChild variant="gold" size="sm" className="w-full uppercase text-xs tracking-wider font-semibold">
              <a href="/shop">
                <span>Shop With Points</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Referral Program Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
          <div>
            <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-brand-gold-600 font-bold mb-1">
              <Share2 className="w-4 h-4 text-brand-gold" />
              <span>Patron Invitation Circle</span>
            </div>
            <h3 className="text-xl font-serif font-bold text-brand-charcoal">
              Refer a Friend & Earn ₦2,000 Each
            </h3>
            <p className="text-xs text-gray-500 mt-1 max-w-lg">
              Give your friends 200 reward points (₦2,000 credit) on their first order. You will receive 200 points as soon as they register using your code.
            </p>
          </div>

          {/* Referral Code Box */}
          <div className="flex items-center space-x-2 bg-[#FAF8F5] border border-brand-gold/40 rounded-xl p-2.5">
            <div className="px-3 py-1 bg-white rounded-lg border border-gray-200 font-mono font-bold text-sm text-brand-emerald-900 tracking-wider">
              {account.referral_code}
            </div>
            <Button
              onClick={handleCopy}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Enter Friend's Referral Code */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-xs text-gray-600">
            Have a friend's VIP referral code? Enter it here to claim your 200 welcome bonus points:
          </div>

          <form onSubmit={handleApplyReferral} className="flex items-center space-x-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="e.g. GLOWS-AB12CD"
              value={referralInput}
              onChange={(e) => setReferralInput(e.target.value)}
              className="text-xs uppercase font-mono rounded-lg border-gray-300 focus:border-brand-emerald-500 focus:ring-brand-emerald-500"
            />
            <Button
              type="submit"
              variant="gold"
              size="sm"
              disabled={submittingReferral || !referralInput.trim()}
              className="uppercase tracking-wider text-xs font-semibold shrink-0"
            >
              {submittingReferral ? "Applying..." : "Redeem"}
            </Button>
          </form>
        </div>
      </div>

      {/* Points History Activity Ledger */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-brand-charcoal">
            Points Ledger & Activity History
          </h3>
          <span className="text-xs text-gray-400">
            Showing latest {transactions.length} activities
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl text-gray-400 text-xs">
            <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <span>No points activity recorded yet. Points will appear here upon placing orders.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Activity</th>
                  <th className="py-2.5">Reference</th>
                  <th className="py-2.5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/50">
                    <td className="py-3 text-gray-500 font-mono">
                      {new Date(tx.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}
                    </td>
                    <td className="py-3 font-medium text-brand-charcoal">
                      {tx.description}
                    </td>
                    <td className="py-3 text-gray-400 font-mono">
                      {tx.reference_id || "—"}
                    </td>
                    <td className={`py-3 text-right font-bold font-mono ${
                      tx.points_change > 0 ? "text-emerald-700" : "text-rose-600"
                    }`}>
                      {tx.points_change > 0 ? `+${tx.points_change}` : tx.points_change} pts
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
