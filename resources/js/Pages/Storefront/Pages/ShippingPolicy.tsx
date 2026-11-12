import React from "react";
import { Head, Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { Truck, ShieldCheck, Clock, MapPin, PackageCheck } from "lucide-react";
import { formatNaira } from "@/lib/utils";

interface ShippingZone {
  id: number;
  name: string;
  states: string[];
  base_rate: string;
  estimated_days: string;
}

interface ShippingPolicyProps {
  zones: ShippingZone[];
}

export default function ShippingPolicy({ zones }: ShippingPolicyProps) {
  return (
    <StorefrontLayout>
      <Head title="Shipping & Delivery Policy - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            Nationwide Fulfilment
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Shipping & Delivery Policy
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            Reliable, tracked dispatch across all 36 Nigerian States and the Federal Capital Territory (Abuja).
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Value badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-gray-200 space-y-2">
            <Truck className="w-6 h-6 text-brand-emerald-700" />
            <h3 className="font-serif font-bold text-sm text-brand-charcoal">
              Trusted Couriers
            </h3>
            <p className="text-xs text-gray-500">
              Dispatched with verified partners including GIG Logistics, DHL Express, and Red Star.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-gray-200 space-y-2">
            <PackageCheck className="w-6 h-6 text-brand-emerald-700" />
            <h3 className="font-serif font-bold text-sm text-brand-charcoal">
              End-to-End Tracking
            </h3>
            <p className="text-xs text-gray-500">
              Receive live waybill numbers and SMS/WhatsApp dispatch alerts as soon as parcels depart.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-gray-200 space-y-2">
            <ShieldCheck className="w-6 h-6 text-brand-emerald-700" />
            <h3 className="font-serif font-bold text-sm text-brand-charcoal">
              Insured & Boxed
            </h3>
            <p className="text-xs text-gray-500">
              Luxury apparel and delicate fascinators packed in branded protective rigid boxes.
            </p>
          </div>
        </div>

        {/* Dynamic Zone Table */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-brand-charcoal">
                Delivery Zones & Estimated Timelines
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Standard delivery tariffs calculated automatically at checkout based on your state
              </p>
            </div>
            <Link
              href="/orders/track"
              className="text-xs font-semibold text-brand-emerald-700 hover:underline"
            >
              Track an existing shipment &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider text-left">
                  <th className="py-3 px-4">Region / Zone</th>
                  <th className="py-3 px-4">States Covered</th>
                  <th className="py-3 px-4">Estimated Delivery</th>
                  <th className="py-3 px-4 text-right">Standard Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {zones && zones.length > 0 ? (
                  zones.map((zone) => (
                    <tr key={zone.id} className="hover:bg-gray-50/50">
                      <td className="py-3.5 px-4 font-bold text-brand-charcoal">
                        {zone.name}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 max-w-xs">
                        {Array.isArray(zone.states) ? zone.states.slice(0, 5).join(", ") + (zone.states.length > 5 ? ` +${zone.states.length - 5} more` : "") : zone.states}
                      </td>
                      <td className="py-3.5 px-4 text-brand-emerald-800 font-medium">
                        {zone.estimated_days}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-brand-charcoal">
                        {formatNaira(zone.base_rate)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      Loading delivery zones...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Shipping Terms */}
        <div className="space-y-6 text-xs text-gray-600 leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-serif text-base font-bold text-brand-charcoal">
              Order Processing & Dispatch Protocol
            </h3>
            <p>
              In-stock ready-to-wear items and fabrics are processed and packaged within 24 hours of payment verification. Customized garments, bespoke pleating adjustments, and hand-molded fascinators or auto-gele pieces require 2 to 4 business days of atelier preparation prior to dispatch.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-base font-bold text-brand-charcoal">
              Delivery Address & Landmark Requirement
            </h3>
            <p>
              To ensure smooth courier handover, please provide a complete residential or office address, the nearest recognizable landmark (e.g. junction, bus stop, bank branch), and an active Nigerian telephone number that can receive courier calls on delivery day.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-base font-bold text-brand-charcoal">
              Damaged or Tampered Parcels
            </h3>
            <p>
              All Glows Collections packages are sealed with branded security tape. In the unlikely event that your parcel arrives torn, opened, or substantially damaged, please refuse delivery from the rider or document the exterior with photographs immediately and contact care@glowscollections.com within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
