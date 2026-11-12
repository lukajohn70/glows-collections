import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Sparkles, Scissors, Heart, Award, ShieldCheck, MapPin } from "lucide-react";
import { Button } from "@/Components/ui/button";

export default function About() {
  return (
    <StorefrontLayout>
      <Head title="Our Story - Timeless Elegance, Beautifully Crafted" />

      {/* Hero Header */}
      <section className="relative bg-brand-charcoal text-white py-24 border-b-4 border-brand-gold overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center space-x-2 text-brand-gold text-xs uppercase tracking-[0.25em] font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>The Glows Collections Heritage</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-brand-cream">
            Timeless Elegance, <br className="hidden sm:inline" />
            <span className="italic text-brand-gold">Beautifully Crafted.</span>
          </h1>
          <p className="text-gray-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Born from a passion for bespoke Nigerian luxury, Glows Collections blends classic tailoring, exquisite textiles, and contemporary African silhouettes into garments that command grace.
          </p>
        </div>
      </section>

      {/* Editorial Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <div className="text-xs uppercase tracking-widest text-brand-emerald-700 font-bold">
              Our Genesis
            </div>
            <h2 className="font-serif text-3xl font-bold text-brand-charcoal">
              A Philosophy of Distinction & African Grace
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              At Glows Collections, we believe true elegance doesn’t scream; it radiates. From our flagship atelier in Kaduna, Nigeria, we craft refined ready-to-wear collections, precision-engineered pleated skirts, handcrafted fascinators, and bespoke auto-gele crowns that celebrate regal African femininity and charismatic masculine composure.
            </p>
            <p className="text-gray-600 text-sm leading-relaxed">
              Every garment is cut from hand-selected premium textiles—from raw silks, brocades, and fine cashmeres to crisp cotton voiles. We respect both traditional craftsmanship and modern convenience, providing seamless assisted ordering and direct courier fulfilment across Nigeria.
            </p>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] rounded-2xl bg-brand-emerald-950 p-8 text-brand-cream flex flex-col justify-between border-2 border-brand-gold/40 shadow-xl">
              <div className="space-y-4">
                <Scissors className="w-10 h-10 text-brand-gold" />
                <h3 className="font-serif text-2xl text-brand-gold-300">
                  Precision in Every Seam
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  "Fashion is transient, but style and impeccable finishing endure. When you wear Glows Collections, you wear confidence, heritage, and pride."
                </p>
              </div>
              <div className="pt-6 border-t border-white/10 text-xs">
                <span className="font-serif italic text-brand-gold text-lg block">Creative Directorate</span>
                <span className="text-gray-400">Glows Collections Atelier, Kaduna, Nigeria</span>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-white rounded-2xl border border-gray-200 shadow-sm space-y-3 hover:border-brand-emerald-300 transition">
            <div className="w-12 h-12 rounded-xl bg-brand-cream flex items-center justify-center text-brand-emerald-700">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-charcoal">
              Artisanal Tailoring
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Every seam, hemline, and pleat is scrutinized for structural longevity and effortless comfort under tropical and air-conditioned climates alike.
            </p>
          </div>

          <div className="p-8 bg-white rounded-2xl border border-gray-200 shadow-sm space-y-3 hover:border-brand-emerald-300 transition">
            <div className="w-12 h-12 rounded-xl bg-brand-cream flex items-center justify-center text-brand-emerald-700">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-charcoal">
              Curated Textiles
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              We supply both finished luxury garments and raw textiles cut to custom lengths (decimal metres) for discerning clients with their own master tailors.
            </p>
          </div>

          <div className="p-8 bg-white rounded-2xl border border-gray-200 shadow-sm space-y-3 hover:border-brand-emerald-300 transition">
            <div className="w-12 h-12 rounded-xl bg-brand-cream flex items-center justify-center text-brand-emerald-700">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-charcoal">
              Financial Integrity
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Transparent sequential invoicing, instant Paystack digital checkout, and verified bank transfers with verifiable official receipts.
            </p>
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-brand-cream-light border border-brand-gold/30 rounded-3xl p-10 text-center space-y-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-charcoal">
            Experience the Collection Today
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto">
            Discover our curated arrivals, or speak directly with our styling concierge via WhatsApp for custom sizing and bespoke occasion wear.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild variant="emerald" size="lg">
              <Link href="/shop">Explore Storefront</Link>
            </Button>
            <Button asChild variant="gold" size="lg">
              <Link href="/contact">Visit Showroom / Concierge</Link>
            </Button>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
