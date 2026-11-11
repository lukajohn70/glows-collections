import React from "react";
import { Sparkles, Truck, ShieldCheck } from "lucide-react";

export default function AnnouncementBar() {
  return (
    <div className="bg-brand-emerald-900 text-brand-gold-200 text-xs py-2 px-4 border-b border-brand-gold/20">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="hidden sm:flex items-center space-x-2">
          <Truck className="w-3.5 h-3.5 text-brand-gold" />
          <span>Nationwide Delivery across all 36 Nigerian States & FCT</span>
        </div>
        <div className="flex items-center space-x-1 mx-auto sm:mx-0">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
          <span className="font-medium tracking-wide">
            New Festive Ready-to-Wear & Luxury Auto-Gele Collections Now In Stock
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-2">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
          <span>Verified Bank Transfer & Paystack Secured</span>
        </div>
      </div>
    </div>
  );
}
