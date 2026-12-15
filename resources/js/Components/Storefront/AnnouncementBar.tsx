import React from "react";
import { Sparkles, Truck, Phone, MapPin } from "lucide-react";

export default function AnnouncementBar() {
  return (
    <div className="bg-brand-emerald-950 text-brand-gold-200 text-[11px] py-2 px-4 border-b border-brand-gold/30">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="hidden sm:flex items-center space-x-2">
          <MapPin className="w-3.5 h-3.5 text-brand-gold" />
          <span>Kaduna, Nigeria &bull; Nationwide Doorstep Delivery</span>
        </div>

        <div className="flex items-center space-x-1.5 mx-auto sm:mx-0">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold shrink-0" />
          <span className="font-medium tracking-wide text-brand-cream">
            Timeless Elegance, Beautifully Crafted &bull; New Festive Collections In Stock
          </span>
        </div>

        <div className="hidden md:flex items-center space-x-2 text-brand-gold">
          <Phone className="w-3.5 h-3.5" />
          <a
            href="https://wa.me/2348078043667"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline font-semibold"
          >
            Tel / WhatsApp: 08078043667
          </a>
        </div>
      </div>
    </div>
  );
}
