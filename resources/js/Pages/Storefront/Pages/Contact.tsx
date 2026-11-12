import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { MapPin, Phone, Mail, MessageSquare, Clock, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const whatsappConciergeNumber = "+2348078043667";
  const whatsappUrl = `https://wa.me/${whatsappConciergeNumber}?text=${encodeURIComponent(
    "Hello Glows Collections, I would like to inquire about your collections and bespoke ordering."
  )}`;

  return (
    <StorefrontLayout>
      <Head title="Contact Us & Styling Concierge - Glows Collections" />

      {/* Header */}
      <section className="bg-brand-charcoal text-white py-16 border-b-4 border-brand-gold">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-semibold">
            We are at your service
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
            Contact & Styling Concierge
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm max-w-xl mx-auto">
            Whether inquiring about ready-to-wear sizing, custom pleated skirts, bridal auto-gele, or corporate invoices, our team is ready to assist you.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Direct Concierge Info */}
          <div className="space-y-6">
            <div className="bg-brand-cream/80 border border-brand-gold/30 rounded-2xl p-6 space-y-5">
              <h2 className="font-serif text-xl font-bold text-brand-charcoal">
                Atelier & Concierge
              </h2>

              <div className="space-y-4 text-xs text-gray-700">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-brand-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-brand-charcoal">Atelier & Fulfilment Hub</strong>
                    <span>Kaduna, Nigeria — Serving Kaduna and Nationwide</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="w-5 h-5 text-brand-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-brand-charcoal">Direct Line & WhatsApp</strong>
                    <a href="tel:08078043667" className="hover:text-brand-emerald-800 font-bold">08078043667</a>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Mail className="w-5 h-5 text-brand-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-brand-charcoal">Client Care</strong>
                    <span>care@glowscollections.com</span>
                    <br />
                    <span>finance@glowscollections.com</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-brand-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-brand-charcoal">Business Hours (WAT)</strong>
                    <span>Monday – Friday: 9:00 AM – 6:00 PM</span>
                    <br />
                    <span>Saturday: 10:00 AM – 5:00 PM</span>
                    <br />
                    <span className="text-gray-400">Sunday: Closed (Online Orders Active)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Concierge Button */}
            <div className="p-6 bg-emerald-900 text-white rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-emerald-300 text-xs uppercase tracking-wider font-semibold">
                <MessageSquare className="w-4 h-4" />
                <span>Instant WhatsApp Concierge</span>
              </div>
              <p className="text-xs text-gray-200 leading-relaxed">
                Need immediate size guidance or want to generate a WhatsApp assisted invoice? Chat live with our styling team.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition"
              >
                Chat on WhatsApp Now &rarr;
              </a>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-brand-charcoal mb-2">
              Send Us a Message
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Fill in your inquiry and our styling representative will respond within 2 to 4 business hours.
            </p>

            {submitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-emerald-900">
                  Message Sent Successfully
                </h3>
                <p className="text-xs text-emerald-700 max-w-md mx-auto">
                  Thank you for reaching out to Glows Collections. We have received your inquiry and will contact you via email or phone promptly.
                </p>
                <Button
                  onClick={() => setSubmitted(false)}
                  variant="outline"
                  size="sm"
                  className="mt-4"
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Your Full Name *
                    </label>
                    <Input
                      required
                      placeholder="e.g. Folake Adeyemi"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="folake@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Phone Number (WhatsApp Preferred)
                    </label>
                    <Input
                      placeholder="+234 803 000 0000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Subject
                    </label>
                    <select
                      className="w-full h-10 px-3 py-2 text-xs rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-1 focus:ring-brand-emerald-700"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Sizing & Fit Consultation">Sizing & Fit Consultation</option>
                      <option value="Bespoke Pleated Skirts / Auto-Gele">Bespoke Pleated Skirts / Auto-Gele</option>
                      <option value="Fabric Metre Purchase Inquiry">Fabric Metre Purchase Inquiry</option>
                      <option value="Corporate / Bulk Invoicing">Corporate / Bulk Invoicing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Your Message / Requirements *
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Provide details about your desired outfit, fabric requirements, or order query..."
                    className="w-full text-xs p-3 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-brand-emerald-700"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <Button type="submit" variant="emerald" size="lg" className="w-full sm:w-auto">
                  <Send className="w-4 h-4 mr-2" />
                  Submit Inquiry
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
