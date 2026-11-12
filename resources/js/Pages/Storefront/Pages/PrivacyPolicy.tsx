import React from "react";
import { Head } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { ShieldCheck, Lock, Eye, Server } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <StorefrontLayout>
      <Head title="Privacy Policy - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            Trust & Security
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Privacy Policy
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            Your privacy and security are paramount. Learn how Glows Collections protects your personal data in accordance with Nigerian Data Protection Regulations (NDPR).
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 text-xs text-gray-600 leading-relaxed">
        <div className="p-6 bg-brand-cream/80 border border-brand-gold/40 rounded-2xl flex items-center space-x-3 text-brand-emerald-900 font-medium">
          <ShieldCheck className="w-6 h-6 text-brand-gold shrink-0" />
          <span>Last Updated: January 2026. This policy applies to all visitors, registered accounts, and shoppers on glowscollections.com.</span>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            1. Information We Collect
          </h2>
          <p>
            When you browse our catalogue, register an account, or complete checkout, we collect essential information to fulfil your order:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-2">
            <li><strong>Contact details:</strong> Full name, email address, phone number (and WhatsApp contact if provided).</li>
            <li><strong>Delivery information:</strong> State, LGA, street address, landmark instructions, recipient contact.</li>
            <li><strong>Order records:</strong> Purchased product variants, decimal fabric lengths, invoice records, and verified payment receipts.</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            2. Payment Security & Card Data (Paystack)
          </h2>
          <p>
            Glows Collections does <strong>not</strong> store your credit or debit card numbers, CVV codes, or bank account PINs on our servers. All digital transactions are processed through <strong>Paystack</strong>, a PCI-DSS certified gateway with end-to-end 256-bit SSL encryption.
          </p>
          <p>
            For Direct Bank Transfers, payment proof slips uploaded for manual audit are stored in protected private server directories accessible exclusively by authorized senior finance personnel.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            3. How We Use Your Information
          </h2>
          <p>
            We use your personal data strictly for:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-2">
            <li>Processing, dispatching, and tracking your physical parcel with regional courier partners.</li>
            <li>Generating official sequential invoices (`GC-INV-YYYY-XXXXXX`) and verified payment receipts (`GC-REC-YYYY-XXXXXX`).</li>
            <li>Sending critical order status and shipment waybill updates via email or WhatsApp.</li>
            <li>Providing bespoke styling concierge and assisted order generation upon your request.</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            4. Third-Party Disclosures
          </h2>
          <p>
            We never sell, rent, or trade your personal information to third-party marketers. Your delivery address and telephone number are shared solely with verified logistics partners (such as GIG Logistics, DHL, or Red Star Express) strictly to facilitate doorstep delivery.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-brand-charcoal">
            5. Contact our Data Protection Officer
          </h2>
          <p>
            If you wish to review, update, or request the deletion of your personal account data, please contact privacy@glowscollections.com or write to our Lekki atelier in Lagos, Nigeria.
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}
