import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { FileText, ShieldAlert } from "lucide-react";

export default function Terms() {
  return (
    <StorefrontLayout>
      <Head title="Terms and Conditions - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            Legal Terms of Service
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Terms & Conditions
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            Please read these terms carefully before accessing the Glows Collections storefront, issuing orders, or making payments.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 text-xs text-gray-600 leading-relaxed">
        <div className="p-6 bg-brand-cream/80 border border-brand-gold/40 rounded-2xl flex items-center space-x-3 text-brand-emerald-900 font-medium">
          <FileText className="w-6 h-6 text-brand-gold shrink-0" />
          <span>Operating under the commercial and retail regulations of the Federal Republic of Nigeria.</span>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            1. Platform Operation & Business Model
          </h2>
          <p>
            Glows Collections operates an independent, single-vendor fashion and textile house. All products listed in our catalogue are stocked and fulfilled directly from our Nigerian operations. We do not operate a multi-vendor marketplace or third-party drop-shipping service.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            2. Currency & Pricing
          </h2>
          <p>
            All prices on Glows Collections are quoted and billed in <strong>Nigerian Naira (₦ / NGN)</strong>. We reserve the right to revise prices for upcoming collections, fabrics, and shipping zone tariffs based on prevailing material costs and courier rates without retroactive changes to existing confirmed orders.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            3. Order Placement, Invoices & Sequential Integrity
          </h2>
          <p>
            Upon completing checkout or confirming an assisted WhatsApp order, an official Glows Collections invoice is generated with a unique sequential identifier (e.g. `GC-INV-2026-000001`). 
          </p>
          <p>
            Orders are confirmed for fulfillment only upon verified receipt of cleared funds through Paystack or confirmed reconciliation of direct bank transfers into our corporate account. Stock is reserved upon order generation and held subject to timely settlement within stated invoice payment windows.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            4. Fabric Running Metre Purchases
          </h2>
          <p>
            Textiles sold by length are measured accurately using calibrated metre standards down to decimal increments (e.g. 1.50m, 2.75m). Once a running length of fabric has been cut from the bolt according to a customer's specific order, that piece cannot be returned or cancelled except in the confirmed event of a structural defect.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            5. Handcrafted Headwear & Hygiene
          </h2>
          <p>
            All fascinators, headpieces, and auto-gele crowns are handcrafted accessories. For hygiene and customer safety reasons, headpieces with broken hygiene seals cannot be accepted for return or exchange.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            6. Governing Law
          </h2>
          <p>
            These Terms & Conditions are governed by and construed in accordance with the laws of the Federal Republic of Nigeria. Any disputes arising shall be subject to the exclusive jurisdiction of the state courts of Lagos State, Nigeria.
          </p>
        </div>

        <div className="pt-6 border-t border-gray-200 text-center">
          <p className="text-gray-500">
            For inquiries regarding our commercial terms, please contact <a href="mailto:legal@glowscollections.com" className="text-brand-emerald-700 font-semibold underline">legal@glowscollections.com</a>.
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}
