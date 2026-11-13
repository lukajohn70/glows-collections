import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";

export default function WhatsAppConciergeButton() {
  const [isOpen, setIsOpen] = useState(false);
  const phoneNumber = "2348078043667";
  const defaultMessage = encodeURIComponent(
    "Hello Glows Collections Atelier (Kaduna)! 🌟 I am browsing your online collection and would like bespoke styling assistance or to make an inquiry."
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Floating Card Popup if opened */}
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="bg-[#0A5C36] text-white p-4 flex items-center justify-between border-b-2 border-[#C5A059]">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-[#C5A059]" />
              </div>
              <div>
                <div className="text-xs font-serif font-bold uppercase tracking-wider">
                  Kaduna Atelier Concierge
                </div>
                <div className="text-[10px] text-emerald-200 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-pulse" />
                  Available on WhatsApp
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white/70 hover:text-white p-1 rounded transition"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 text-xs text-gray-600 space-y-3">
            <p className="leading-relaxed">
              Welcome to <strong>Glows Collections</strong>. Our master tailors and bespoke stylists in Kaduna are ready to assist you with custom measurements, fabric selection, or direct ordering.
            </p>
            <div className="bg-brand-cream/60 p-2.5 rounded-lg border border-gray-200 text-[11px] text-gray-700">
              <span className="font-semibold text-brand-emerald-800">Direct Line:</span> +234 807 804 3667
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold tracking-wide text-xs transition shadow-md"
            >
              <MessageCircle className="w-4 h-4 mr-1.5" />
              Chat on WhatsApp Now
            </a>
          </div>
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <div className="flex items-center space-x-2">
        {!isOpen && (
          <span className="hidden sm:inline-block bg-white text-brand-charcoal text-[11px] font-semibold py-1 px-3 rounded-full shadow-lg border border-gray-200">
            Chat with Kaduna Atelier
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-emerald-200"
          aria-label="WhatsApp Concierge"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          )}
        </button>
      </div>
    </div>
  );
}
