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
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {/* Floating Card Popup if opened */}
      {isOpen && (
        <div className="mb-3 w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain bg-white rounded-xl shadow-2xl border border-gray-200 gc-popover-br">
          <div className="bg-[#0A5C36] text-white p-4 flex items-center justify-between border-b-2 border-[#C5A059]">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-[#C5A059]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-serif font-bold uppercase tracking-wider">
                  Kaduna Atelier Concierge
                </div>
                <div className="text-[10px] text-emerald-200 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 shrink-0" />
                  Available on WhatsApp
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 transition-colors shrink-0"
              aria-label="Close concierge card"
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
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold tracking-wide text-xs transition-colors shadow-md active:scale-[0.98]"
            >
              <MessageCircle className="w-4 h-4 mr-1.5 shrink-0" />
              Chat on WhatsApp Now
            </a>
          </div>
        </div>
      )}

      {/* Main Floating Trigger Button (restrained palette so primary Hero CTAs lead attention) */}
      <div className="flex items-center space-x-2">
        {!isOpen && (
          <span className="hidden lg:inline-block bg-white/95 backdrop-blur-sm text-brand-charcoal text-[11px] font-medium py-1 px-2.5 rounded-full shadow-sm border border-gray-200/80">
            Stylist Chat
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-brand-charcoal hover:bg-brand-charcoal/90 text-brand-gold border border-brand-gold/45 flex items-center justify-center shadow-lg transition-transform duration-150 ease-ease-out-expo hover:scale-105 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          aria-label="WhatsApp Concierge"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <>
              <MessageCircle className="w-5 h-5" />
              <span
                aria-hidden="true"
                className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
              />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
