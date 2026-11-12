import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck, Mail } from "lucide-react";

export default function ReturnsPolicy() {
  return (
    <StorefrontLayout>
      <Head title="Returns & Exchanges Policy - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            Customer Satisfaction
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Returns & Exchanges Policy
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            We are dedicated to ensuring you cherish every piece from Glows Collections. Review our guidelines for size exchanges and returns.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        {/* Highlight Banner */}
        <div className="p-6 bg-brand-cream/80 border border-brand-gold/40 rounded-2xl flex items-start space-x-4">
          <RefreshCw className="w-6 h-6 text-brand-emerald-700 shrink-0 mt-1" />
          <div className="space-y-1 text-xs">
            <h3 className="font-serif text-base font-bold text-brand-charcoal">
              7-Day Exchange Window
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Ready-to-wear garments in original unworn condition with tags attached are eligible for size exchange or store credit within 7 calendar days of receipt.
            </p>
          </div>
        </div>

        {/* Conditions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-emerald-800 font-serif font-bold text-base">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Eligible for Exchange</span>
            </div>
            <ul className="space-y-2 text-xs text-gray-600 list-disc list-inside leading-relaxed">
              <li>Unworn, unwashed standard ready-to-wear clothing.</li>
              <li>Garments with original designer tags and security seals intact.</li>
              <li>Items received with manufacturing defects or incorrect shipments reported within 48 hours.</li>
              <li>Size exchange requests subject to variant inventory availability.</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-rose-800 font-serif font-bold text-base">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Non-Returnable Items</span>
            </div>
            <ul className="space-y-2 text-xs text-gray-600 list-disc list-inside leading-relaxed">
              <li>Fabrics cut to custom running metres (as raw textiles are cut specifically to client specifications).</li>
              <li>Handcrafted Fascinators and Auto-Gele headpieces once the hygienic seal has been opened.</li>
              <li>Bespoke customized garments altered to specific customer measurements.</li>
              <li>Items marked "Final Clearance" or purchased during private trunk flash sales.</li>
            </ul>
          </div>
        </div>

        {/* Step-by-Step Return Process */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-6">
          <h2 className="font-serif text-xl font-bold text-brand-charcoal">
            How to Initiate an Exchange
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2 border-l-2 border-brand-gold pl-4">
              <div className="font-mono font-bold text-brand-emerald-800">STEP 1</div>
              <h4 className="font-semibold text-brand-charcoal">Notify Our Concierge</h4>
              <p className="text-gray-500">
                Email care@glowscollections.com or WhatsApp our client desk with your Order Number (e.g. GC-ORD-2026-000001) and exchange reason.
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-brand-gold pl-4">
              <div className="font-mono font-bold text-brand-emerald-800">STEP 2</div>
              <h4 className="font-semibold text-brand-charcoal">Courier Return</h4>
              <p className="text-gray-500">
                Pack the item securely in its original packaging and dispatch via courier to our atelier in Kaduna, Nigeria.
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-brand-gold pl-4">
              <div className="font-mono font-bold text-brand-emerald-800">STEP 3</div>
              <h4 className="font-semibold text-brand-charcoal">Quality Check & Dispatch</h4>
              <p className="text-gray-500">
                Upon inspection (within 24-48 hours), your replacement size will be dispatched, or store credit issued immediately.
              </p>
            </div>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center space-y-3 pt-4">
          <p className="text-xs text-gray-500">
            Questions regarding an exchange? Reach our concierge directly.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center px-4 py-2 bg-brand-emerald-700 hover:bg-brand-emerald-800 text-white rounded-lg text-xs font-semibold shadow transition"
          >
            <Mail className="w-3.5 h-3.5 mr-1.5" />
            Contact Customer Support
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}
