import React, { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/Components/ui/button";
import { Badge } from "@/Components/ui/badge";
import { Input } from "@/Components/ui/input";
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Key,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  Building,
  Phone,
  Mail,
  Server,
  RefreshCw,
  Sliders,
  Sparkles,
  Info,
} from "lucide-react";

interface SettingsIndexProps extends PageProps {
  paystack: {
    public_key: string;
    secret_key_masked: string;
    has_secret_key: boolean;
    mode: "test" | "live";
    enabled: boolean;
    webhook_url: string;
  };
  store: {
    bank_name: string;
    account_name: string;
    account_number: string;
    sort_code: string;
    bank_instructions: string;
    atelier_phone: string;
    concierge_email: string;
  };
  system: {
    app_env: string;
    app_debug: boolean;
    app_url: string;
  };
}

export default function SettingsIndex({
  paystack,
  store,
  system,
}: SettingsIndexProps) {
  const { flash } = usePage<SettingsIndexProps>().props;

  // Paystack Form State
  const [paystackForm, setPaystackForm] = useState({
    paystack_public_key: paystack.public_key || "",
    paystack_secret_key: "",
    paystack_mode: paystack.mode || "test",
    paystack_enabled: paystack.enabled ?? true,
  });

  const [showSecretKey, setShowSecretKey] = useState(false);
  const [isSavingPaystack, setIsSavingPaystack] = useState(false);
  const [isTestingPaystack, setIsTestingPaystack] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Store & Banking Form State
  const [storeForm, setStoreForm] = useState({
    bank_name: store.bank_name || "",
    account_name: store.account_name || "",
    account_number: store.account_number || "",
    sort_code: store.sort_code || "",
    bank_instructions: store.bank_instructions || "",
    atelier_phone: store.atelier_phone || "",
    concierge_email: store.concierge_email || "",
  });

  const [isSavingStore, setIsSavingStore] = useState(false);

  // Handle Paystack Save
  const handleSavePaystack = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPaystack(true);

    router.post(
      "/admin/settings/paystack",
      {
        paystack_public_key: paystackForm.paystack_public_key,
        paystack_secret_key: paystackForm.paystack_secret_key,
        paystack_mode: paystackForm.paystack_mode,
        paystack_enabled: paystackForm.paystack_enabled,
      },
      {
        preserveScroll: true,
        onFinish: () => setIsSavingPaystack(false),
      }
    );
  };

  // Handle Test Connection
  const handleTestConnection = () => {
    setIsTestingPaystack(true);

    router.post(
      "/admin/settings/paystack/test",
      {
        secret_key: paystackForm.paystack_secret_key,
      },
      {
        preserveScroll: true,
        onFinish: () => setIsTestingPaystack(false),
      }
    );
  };

  // Handle Copy Webhook
  const handleCopyWebhook = () => {
    navigator.clipboard.writeText(paystack.webhook_url);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2500);
  };

  // Handle Store Save
  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingStore(true);

    router.post("/admin/settings/store", storeForm, {
      preserveScroll: true,
      onFinish: () => setIsSavingStore(false),
    });
  };

  return (
    <AdminLayout title="System Settings & Payment Gateway Console">
      <Head title="Settings & Gateway - Admin Console" />

      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        {/* Flash Notifications */}
        {flash?.success && (
          <div className="flex items-start space-x-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-sm text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{flash.success}</div>
          </div>
        )}

        {flash?.error && (
          <div className="flex items-start space-x-3 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl shadow-sm text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{flash.error}</div>
          </div>
        )}

        {/* Page Header */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 bg-brand-emerald-50 text-brand-emerald-800 rounded-lg">
                <Sliders className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-serif font-bold text-brand-charcoal">
                Platform Configuration & Gateway Control
              </h1>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Safely administer Paystack credentials (AES-256 encrypted), atelier banking details, and deployment environment variables.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {system.app_env === "production" ? (
              system.app_debug ? (
                <Badge className="bg-amber-100 text-amber-900 border-amber-300 px-3 py-1 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                  PROD: APP_DEBUG=true (Caution)
                </Badge>
              ) : (
                <Badge className="bg-emerald-100 text-emerald-900 border-emerald-300 px-3 py-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Production Ready (Debug Off)
                </Badge>
              )
            ) : (
              <Badge className="bg-blue-100 text-blue-900 border-blue-300 px-3 py-1 text-xs">
                <Server className="w-3.5 h-3.5 mr-1 text-blue-600" />
                Environment: {system.app_env.toUpperCase()}
              </Badge>
            )}
          </div>
        </div>

        {/* Grid: Paystack Settings & Banking */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Column: Paystack Payment Gateway */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50/50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-emerald-800 flex items-center justify-center text-brand-gold shadow-sm">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-serif font-bold text-brand-charcoal">
                      Paystack Payment Gateway
                    </h2>
                    <p className="text-xs text-gray-500">
                      Live debit card, Apple Pay, USSD & Nigerian bank rails
                    </p>
                  </div>
                </div>

                <Badge
                  className={
                    paystackForm.paystack_mode === "live"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 text-white"
                  }
                >
                  {paystackForm.paystack_mode === "live" ? "Live Mode" : "Test Sandbox"}
                </Badge>
              </div>

              <form onSubmit={handleSavePaystack} className="p-6 space-y-6">
                {/* Gateway Enable / Mode Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Gateway Status
                    </label>
                    <div className="flex items-center space-x-3 mt-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPaystackForm({
                            ...paystackForm,
                            paystack_enabled: true,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                          paystackForm.paystack_enabled
                            ? "bg-brand-emerald-800 text-white shadow-sm"
                            : "bg-white text-gray-600 border border-gray-200"
                        }`}
                      >
                        Enabled
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPaystackForm({
                            ...paystackForm,
                            paystack_enabled: false,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                          !paystackForm.paystack_enabled
                            ? "bg-rose-700 text-white shadow-sm"
                            : "bg-white text-gray-600 border border-gray-200"
                        }`}
                      >
                        Disabled
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Operating Mode
                    </label>
                    <div className="flex items-center space-x-3 mt-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPaystackForm({
                            ...paystackForm,
                            paystack_mode: "test",
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                          paystackForm.paystack_mode === "test"
                            ? "bg-amber-600 text-white shadow-sm"
                            : "bg-white text-gray-600 border border-gray-200"
                        }`}
                      >
                        Test / Sandbox
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPaystackForm({
                            ...paystackForm,
                            paystack_mode: "live",
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                          paystackForm.paystack_mode === "live"
                            ? "bg-brand-emerald-800 text-white shadow-sm"
                            : "bg-white text-gray-600 border border-gray-200"
                        }`}
                      >
                        Live Production
                      </button>
                    </div>
                  </div>
                </div>

                {/* Public Key */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-brand-charcoal flex items-center">
                      <Key className="w-3.5 h-3.5 mr-1.5 text-brand-gold" />
                      Paystack Public Key
                    </label>
                    <span className="text-[11px] text-gray-500">
                      Starts with <code className="text-xs">pk_test_</code> or <code className="text-xs">pk_live_</code>
                    </span>
                  </div>
                  <Input
                    type="text"
                    value={paystackForm.paystack_public_key}
                    onChange={(e) =>
                      setPaystackForm({
                        ...paystackForm,
                        paystack_public_key: e.target.value,
                      })
                    }
                    placeholder="pk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="font-mono text-xs"
                  />
                </div>

                {/* Secret Key */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-brand-charcoal flex items-center">
                      <Lock className="w-3.5 h-3.5 mr-1.5 text-brand-emerald-700" />
                      Paystack Secret Key
                    </label>
                    {paystack.has_secret_key && (
                      <span className="text-[11px] text-emerald-700 font-medium flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Encrypted Key Saved
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <Input
                      type={showSecretKey ? "text" : "password"}
                      value={paystackForm.paystack_secret_key}
                      onChange={(e) =>
                        setPaystackForm({
                          ...paystackForm,
                          paystack_secret_key: e.target.value,
                        })
                      }
                      placeholder={
                        paystack.has_secret_key
                          ? `Currently set: ${paystack.secret_key_masked}`
                          : "sk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      }
                      className="font-mono text-xs pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecretKey(!showSecretKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition"
                      title={showSecretKey ? "Hide key" : "Show key"}
                    >
                      {showSecretKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 flex items-start space-x-1">
                    <Info className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <span>
                      Stored in the database with AES-256-CBC encryption. Leave blank to retain existing key.
                    </span>
                  </p>
                </div>

                {/* Webhook Endpoint Info */}
                <div className="p-4 bg-brand-emerald-50/50 rounded-xl border border-brand-emerald-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-brand-emerald-950 flex items-center">
                      <Sparkles className="w-3.5 h-3.5 mr-1 text-brand-gold" />
                      Instant Webhook Callback URL
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyWebhook}
                      className="inline-flex items-center space-x-1 text-xs text-brand-emerald-800 hover:text-brand-emerald-950 font-medium"
                    >
                      {copiedWebhook ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                  </div>
                  <code className="text-[11px] font-mono block bg-white px-3 py-2 rounded-lg border border-brand-emerald-200 text-brand-charcoal select-all overflow-x-auto">
                    {paystack.webhook_url}
                  </code>
                  <p className="text-[11px] text-brand-emerald-900 mt-2">
                    Paste this URL into your <strong>Paystack Dashboard &gt; Settings &gt; API Keys &amp; Webhooks</strong>. Glows Collections automatically signs and verifies every event with HMAC SHA-512.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestConnection}
                    disabled={isTestingPaystack}
                    className="w-full sm:w-auto text-xs border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    {isTestingPaystack ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin text-gray-500" />
                        Testing Connection...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 mr-2 text-brand-emerald-700" />
                        Test API Connection
                      </>
                    )}
                  </Button>

                  <Button
                    type="submit"
                    disabled={isSavingPaystack}
                    className="w-full sm:w-auto bg-brand-emerald-800 hover:bg-brand-emerald-900 text-white text-xs px-6 shadow-sm"
                  >
                    {isSavingPaystack ? "Saving Credentials..." : "Save Gateway Settings"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Bank Details & Concierge & Readiness */}
          <div className="lg:col-span-5 space-y-8">
            {/* Atelier Bank Transfer Configuration */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center space-x-3 bg-gradient-to-r from-white to-gray-50/50">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/20 flex items-center justify-center text-brand-emerald-900 shadow-sm">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-serif font-bold text-brand-charcoal">
                    Atelier Bank Details
                  </h2>
                  <p className="text-xs text-gray-500">
                    Displayed to customers on Checkout & Invoices
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveStore} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Bank Name
                  </label>
                  <Input
                    type="text"
                    value={storeForm.bank_name}
                    onChange={(e) =>
                      setStoreForm({ ...storeForm, bank_name: e.target.value })
                    }
                    placeholder="Zenith Bank PLC"
                    className="text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Account Name
                  </label>
                  <Input
                    type="text"
                    value={storeForm.account_name}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        account_name: e.target.value,
                      })
                    }
                    placeholder="Glows Collections Limited"
                    className="text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Account Number
                    </label>
                    <Input
                      type="text"
                      value={storeForm.account_number}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          account_number: e.target.value,
                        })
                      }
                      placeholder="1223456789"
                      className="font-mono text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Sort Code (Optional)
                    </label>
                    <Input
                      type="text"
                      value={storeForm.sort_code}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          sort_code: e.target.value,
                        })
                      }
                      placeholder="057150013"
                      className="font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Transfer Instructions &amp; Narration Guide
                  </label>
                  <textarea
                    rows={2}
                    value={storeForm.bank_instructions}
                    onChange={(e) =>
                      setStoreForm({
                        ...storeForm,
                        bank_instructions: e.target.value,
                      })
                    }
                    placeholder="Please include your Invoice Number as the transfer narration for swift verification."
                    className="w-full text-xs rounded-md border border-input bg-background px-3 py-2 text-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500"
                  />
                </div>

                {/* Atelier Contact Line */}
                <div className="pt-2 border-t border-gray-100 space-y-3">
                  <h3 className="text-xs font-semibold text-brand-charcoal flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1 text-brand-emerald-700" />
                    Atelier Concierge Line
                  </h3>
                  <div>
                    <Input
                      type="text"
                      value={storeForm.atelier_phone}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          atelier_phone: e.target.value,
                        })
                      }
                      placeholder="+234 807 804 3667"
                      className="text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Concierge Support Email
                    </label>
                    <Input
                      type="email"
                      value={storeForm.concierge_email}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          concierge_email: e.target.value,
                        })
                      }
                      placeholder="concierge@glowscollections.com"
                      className="text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isSavingStore}
                    className="w-full bg-brand-emerald-800 hover:bg-brand-emerald-900 text-white text-xs shadow-sm"
                  >
                    {isSavingStore ? "Updating Details..." : "Save Banking & Contact Info"}
                  </Button>
                </div>
              </form>
            </div>

            {/* Production Readiness Status Box */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-brand-gold" />
                Security &amp; Deployment Readiness
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-600">Paystack Public Key</span>
                  {paystack.public_key ? (
                    <span className="text-emerald-700 font-medium flex items-center">
                      <Check className="w-3.5 h-3.5 mr-1" /> Configured
                    </span>
                  ) : (
                    <span className="text-amber-600 font-medium">Pending Entry</span>
                  )}
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-600">Encrypted Secret Key</span>
                  {paystack.has_secret_key ? (
                    <span className="text-emerald-700 font-medium flex items-center">
                      <Check className="w-3.5 h-3.5 mr-1" /> Stored Encrypted
                    </span>
                  ) : (
                    <span className="text-rose-600 font-medium">Missing</span>
                  )}
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-600">OWASP Security Headers</span>
                  <span className="text-emerald-700 font-medium flex items-center">
                    <Check className="w-3.5 h-3.5 mr-1" /> Active (CSP, HSTS)
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                  <span className="text-gray-600">HMAC Webhook Protection</span>
                  <span className="text-emerald-700 font-medium flex items-center">
                    <Check className="w-3.5 h-3.5 mr-1" /> SHA-512 Enforced
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-gray-600">Production Mode</span>
                  <span
                    className={
                      system.app_env === "production" && !system.app_debug
                        ? "text-emerald-700 font-medium flex items-center"
                        : "text-amber-600 font-medium"
                    }
                  >
                    {system.app_env === "production" && !system.app_debug
                      ? "Fully Hardened"
                      : "Development/Testing"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
