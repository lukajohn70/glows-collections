import React, { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import GlowsLogo from "@/Components/Brand/GlowsLogo";
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  PhoneCall,
  ChevronDown,
} from "lucide-react";

interface NavbarProps {
  cartCount?: number;
}

export default function Navbar({ cartCount = 0 }: NavbarProps) {
  const { auth } = usePage<{ auth: { user: any | null } }>().props;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop All", href: "/shop" },
    { name: "Men's Fashion", href: "/shop?division=men" },
    { name: "Women's Fashion", href: "/shop?division=women" },
    { name: "Ready-to-Wear", href: "/shop?division=ready-to-wear" },
    { name: "Pleated Skirts", href: "/shop?category=pleated-skirts" },
    { name: "Fabrics", href: "/shop?division=fabrics" },
    { name: "Headwear & Auto-Gele", href: "/shop?category=headwear" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-brand-cream-dark transition-all">
      {/* Upper Main Nav Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile hamburger button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-brand-charcoal hover:text-brand-emerald-500 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-brand-charcoal hover:text-brand-emerald-500 ml-1"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop Left: Quick Assistance WhatsApp */}
          <div className="hidden lg:flex items-center space-x-3 text-xs text-brand-charcoal">
            <a
              href="https://wa.me/2348000000000?text=Hello%20Glows%20Collections,%20I%20would%20like%20to%20inquire%20about%20an%20order"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 text-brand-emerald-600 hover:text-brand-emerald-700 font-medium bg-brand-emerald-50 px-3 py-1.5 rounded-full border border-brand-emerald-200 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>WhatsApp Assisted Orders</span>
            </a>
          </div>

          {/* Center Brand Logo */}
          <div className="flex-1 flex justify-center lg:flex-initial">
            <Link href="/" className="group">
              <GlowsLogo size="md" />
            </Link>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-4 sm:space-x-5">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden lg:flex items-center text-brand-charcoal hover:text-brand-emerald-500 transition"
              aria-label="Search catalogue"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/wishlist"
              className="text-brand-charcoal hover:text-brand-emerald-500 transition relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
            </Link>

            {auth.user ? (
              <Link
                href="/dashboard"
                className="flex items-center space-x-1.5 text-sm font-medium text-brand-emerald-700 hover:text-brand-emerald-800 transition"
              >
                <User className="w-5 h-5" />
                <span className="hidden md:inline">{auth.user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-brand-charcoal hover:text-brand-emerald-500 transition flex items-center space-x-1 text-sm font-medium"
              >
                <User className="w-5 h-5" />
                <span className="hidden md:inline">Account</span>
              </Link>
            )}

            <Link
              href="/cart"
              className="relative flex items-center text-brand-charcoal hover:text-brand-emerald-500 transition p-1"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-6 h-6 text-brand-emerald-600" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-gold text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Secondary Horizontal Navigation Bar */}
      <nav className="hidden lg:block bg-brand-cream/80 border-t border-brand-cream-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-center space-x-8 py-3 text-xs font-medium uppercase tracking-widest text-brand-charcoal">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="hover:text-brand-emerald-600 transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-brand-emerald-500 hover:after:w-full after:transition-all"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-xl z-50 p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                <GlowsLogo size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-md text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mt-6 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-md text-sm font-medium text-brand-charcoal hover:bg-brand-emerald-50 hover:text-brand-emerald-700 transition"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 space-y-3">
              <a
                href="https://wa.me/2348000000000"
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-md bg-emerald-600 text-white text-xs font-semibold tracking-wider uppercase shadow"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>

              {auth.user ? (
                <Link
                  href="/dashboard"
                  className="block text-center py-2 text-sm text-brand-emerald-700 font-semibold"
                >
                  My Account Dashboard
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-center text-xs font-medium">
                  <Link
                    href="/login"
                    className="py-2 border border-brand-emerald-500 rounded text-brand-emerald-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="py-2 bg-brand-emerald-500 rounded text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Expandable Search Overlay */}
      {searchOpen && (
        <div className="bg-white border-b border-brand-cream-dark py-4 px-4 sm:px-8 transition-all">
          <div className="max-w-3xl mx-auto flex items-center space-x-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search ready-to-wear, fabrics, pleated skirts, auto-gele, fascinators..."
              className="w-full border-none focus:ring-0 text-sm text-brand-charcoal placeholder-gray-400"
              autoFocus
            />
            <button
              onClick={() => setSearchOpen(false)}
              className="text-xs uppercase font-medium text-gray-500 hover:text-gray-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
