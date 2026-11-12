import React, { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { HelpCircle, ChevronDown, ChevronUp, ShoppingBag, CreditCard, Truck, Scissors, FileText } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqCategory {
  category: string;
  icon: React.ElementType;
  items: FaqItem[];
}

export default function Faq() {
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({
    "0-0": true,
  });

  const toggleItem = (catIdx: number, itemIdx: number) => {
    const key = `${catIdx}-${itemIdx}`;
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const faqData: FaqCategory[] = [
    {
      category: "Ordering & Custom Sizing",
      icon: ShoppingBag,
      items: [
        {
          question: "How do I choose the right size for ready-to-wear items?",
          answer:
            "Every product page features a detailed sizing chart with bust, waist, hip, and length measurements in inches. If you fall between sizes or want custom adjustments (e.g. extra sleeve or skirt length), please message our WhatsApp concierge before placing your order.",
        },
        {
          question: "Can I place an assisted order via WhatsApp?",
          answer:
            "Yes! You can browse our catalogue and click the 'Order on WhatsApp' button on any product. Our styling manager will confirm your measurements, calculate your delivery fee, and issue a direct Glows Collections official invoice link with payment instructions.",
        },
        {
          question: "Are your auto-gele and fascinators pre-tied and ready to wear?",
          answer:
            "Yes! All our auto-gele headpieces are handcrafted and pre-styled with adjustable inner Velcro and straps. They can be placed on and adjusted in under 60 seconds without needing a professional gele stylist.",
        },
      ],
    },
    {
      category: "Payments, Invoices & Receipts",
      icon: CreditCard,
      items: [
        {
          question: "What payment methods do you accept in Nigeria?",
          answer:
            "We accept instant online debit/credit cards (Mastercard, Visa, Verve) and USSD via Paystack, as well as Direct Bank Transfers to our corporate bank account. All payments are securely encrypted.",
        },
        {
          question: "How do I pay via Bank Transfer and verify my payment?",
          answer:
            "When you select Bank Transfer at checkout or on your invoice view, our corporate account details are shown. Transfer the exact amount and upload your payment slip or bank transaction reference on the invoice page. Once our finance desk verifies the funds in our ledger, your official receipt is automatically generated.",
        },
        {
          question: "Will I receive an official tax invoice and payment receipt?",
          answer:
            "Yes. Every completed transaction generates an official Glows Collections invoice (e.g. GC-INV-2026-000001) and upon settlement, an official verified payment receipt (e.g. GC-REC-2026-000001) downloadable as an A4 Dompdf document.",
        },
      ],
    },
    {
      category: "Fabrics & Decimal Running Metres",
      icon: Scissors,
      items: [
        {
          question: "Can I buy fabrics in decimal lengths (e.g. 1.5m or 2.75m)?",
          answer:
            "Absolutely! Unlike traditional stores that only sell full yards or bundles, Glows Collections supports decimal running metre increments down to 0.25 metres. Simply select or type the exact metres you need on the fabric product page.",
        },
        {
          question: "Are fabric colours identical to what appears on my screen?",
          answer:
            "We photograph all textiles under natural studio lighting to ensure accurate colour rendering. However, slight variations may occur across different device screens and brightness settings.",
        },
      ],
    },
    {
      category: "Nationwide Shipping & Delivery",
      icon: Truck,
      items: [
        {
          question: "How fast is delivery within Lagos and interstate?",
          answer:
            "Lagos deliveries typically arrive within 24 to 48 hours. Deliveries to South-West, Abuja FCT, South-South, and Eastern states take 2 to 4 business days. Northern destinations take 3 to 5 business days via reputable express couriers.",
        },
        {
          question: "How can I track my shipment dispatch?",
          answer:
            "You can track your package at any time using our Public Order Tracking page (/orders/track) using your Order Number and email or phone number. When dispatched, your tracking number and courier link will be displayed.",
        },
      ],
    },
  ];

  return (
    <StorefrontLayout>
      <Head title="Frequently Asked Questions (FAQ) - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            Help & Guidance
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Frequently Asked Questions
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            Find immediate answers regarding orders, sizing, Paystack & bank transfers, invoice generation, and nationwide delivery.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {faqData.map((cat, catIdx) => {
          const Icon = cat.icon;
          return (
            <div key={cat.category} className="space-y-4">
              <div className="flex items-center space-x-3 pb-2 border-b border-brand-gold/30">
                <div className="p-2 bg-brand-cream rounded-lg text-brand-emerald-700">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-xl font-bold text-brand-charcoal">
                  {cat.category}
                </h2>
              </div>

              <div className="space-y-3">
                {cat.items.map((item, itemIdx) => {
                  const key = `${catIdx}-${itemIdx}`;
                  const isOpen = !!openItems[key];
                  return (
                    <div
                      key={item.question}
                      className="border border-gray-200 rounded-xl overflow-hidden bg-white transition"
                    >
                      <button
                        onClick={() => toggleItem(catIdx, itemIdx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between text-xs font-semibold text-brand-charcoal hover:bg-gray-50/80 transition"
                      >
                        <span className="pr-4">{item.question}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-brand-emerald-700 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-xs text-gray-600 leading-relaxed border-t border-gray-100 bg-brand-cream/20">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Still have questions */}
        <div className="p-8 bg-brand-cream-light border border-brand-gold/30 rounded-2xl text-center space-y-4">
          <HelpCircle className="w-8 h-8 text-brand-emerald-700 mx-auto" />
          <h3 className="font-serif text-xl font-bold text-brand-charcoal">
            Still Have Questions?
          </h3>
          <p className="text-xs text-gray-600 max-w-md mx-auto">
            Our styling and concierge team is available to help you Monday through Saturday.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center px-4 py-2.5 rounded-lg bg-brand-emerald-700 text-white text-xs font-semibold hover:bg-brand-emerald-800 transition shadow"
            >
              Contact Concierge
            </Link>
            <Link
              href="/orders/track"
              className="inline-flex items-center px-4 py-2.5 rounded-lg border border-gray-300 text-brand-charcoal text-xs font-semibold hover:bg-white transition"
            >
              Track an Order
            </Link>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
