import React from "react";
import { Link } from "@inertiajs/react";
import GlowsLogo from "@/Components/Brand/GlowsLogo";
import { ShieldCheck, Truck, Clock, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-brand-charcoal text-white pt-16 pb-24 sm:pb-20 border-t-4 border-brand-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Proposition Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-white/10 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start space-x-4">
            <div className="p-3 bg-brand-emerald-900/60 rounded-full text-brand-gold">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-brand-gold-300">
                Nationwide Delivery
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                Fast, reliable dispatch across all 36 Nigerian states & FCT
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start space-x-4">
            <div className="p-3 bg-brand-emerald-900/60 rounded-full text-brand-gold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-brand-gold-300">
                Secure & Verified Payments
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                Instant Paystack checkout and audited bank transfers
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start space-x-4">
            <div className="p-3 bg-brand-emerald-900/60 rounded-full text-brand-gold">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-brand-gold-300">
                Bespoke & Assisted Orders
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                Dedicated WhatsApp styling assistance and custom invoices
              </p>
            </div>
          </div>
        </div>

        {/* Navigation & Details Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-start">
              <GlowsLogo size="md" inverted={true} />
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Glows Collections is Nigeria's premier fashion house for men's
              and women's ready-to-wear, bespoke pleated skirts, exquisite
              fabrics, and handcrafted fascinator and auto-gele headwear.
            </p>
            <div className="space-y-2 text-xs text-gray-300 pt-2">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-brand-gold" />
                <span>Kaduna, Nigeria — Nationwide Fulfilment</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-brand-gold" />
                <a href="tel:08078043667" className="hover:text-brand-gold transition">08078043667</a>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-brand-gold" />
                <span>care@glowscollections.com</span>
              </div>
            </div>
          </div>

          {/* Collections Col */}
          <div>
            <h5 className="font-serif text-base tracking-wider uppercase text-brand-gold mb-4">
              Collections
            </h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/shop?division=men" className="hover:text-white transition">
                  Men's Fashion
                </Link>
              </li>
              <li>
                <Link href="/shop?division=women" className="hover:text-white transition">
                  Women's Fashion
                </Link>
              </li>
              <li>
                <Link href="/shop?division=ready-to-wear" className="hover:text-white transition">
                  Ready-to-Wear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=pleated-skirts" className="hover:text-white transition">
                  Pleated Skirts
                </Link>
              </li>
              <li>
                <Link href="/shop?division=fabrics" className="hover:text-white transition">
                  Fabrics & Textiles
                </Link>
              </li>
              <li>
                <Link href="/shop?category=headwear" className="hover:text-white transition">
                  Fascinators & Auto-Gele
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care Col */}
          <div>
            <h5 className="font-serif text-base tracking-wider uppercase text-brand-gold mb-4">
              Customer Care
            </h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/orders/track" className="hover:text-white transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/customer/invoices" className="hover:text-white transition">
                  Invoices & Receipts
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-white transition">
                  Shipping & Delivery Rates
                </Link>
              </li>
              <li>
                <Link href="/returns-policy" className="hover:text-white transition">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-white transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Col */}
          <div>
            <h5 className="font-serif text-base tracking-wider uppercase text-brand-gold mb-4">
              The Glows Club
            </h5>
            <p className="text-xs text-gray-400 leading-relaxed mb-3">
              Receive private invitations to new collection previews and private trunk sales.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
              <input
                type="email"
                aria-label="Email address for Glows Club newsletter"
                placeholder="Enter your email"
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-brand-gold"
              />
              <button
                type="submit"
                className="w-full py-2 bg-brand-gold text-brand-charcoal font-semibold text-xs rounded hover:bg-brand-gold-400 transition"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-300">
          <p>© {new Date().getFullYear()} Glows Collections. All rights reserved.</p>
          <div className="flex items-center space-x-4 mt-3 sm:mt-0">
            <span>Powered by Paystack & Direct Bank Transfer</span>
            <span>•</span>
            <span>All amounts in Nigerian Naira (₦ NGN)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
