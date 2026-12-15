import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, usePage } from "@inertiajs/react";
import GlowsLogo from "@/Components/Brand/GlowsLogo";
import NotificationBell from "@/Components/Storefront/NotificationBell";
import { useWishlist } from "@/Contexts/WishlistContext";
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  PhoneCall,
  MapPin,
} from "lucide-react";

interface NavbarProps {
  cartCount?: number;
}

export default function Navbar({ cartCount = 0 }: NavbarProps) {
  const { auth } = usePage<{ auth: { user: any | null } }>().props;
  const { wishlistCount } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: "Shop All", href: "/shop" },
    { name: "Men", href: "/shop?division=men" },
    { name: "Women", href: "/shop?division=women" },
    { name: "Ready-to-Wear", href: "/shop?division=ready-to-wear" },
    { name: "Pleated Skirts", href: "/shop?category=pleated-skirts" },
    { name: "Fabrics", href: "/shop?division=fabrics" },
    { name: "Headwear", href: "/shop?category=headwear" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const mobileDrawer =
    mobileMenuOpen && typeof document !== "undefined"
      ? createPortal(
          <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            {/* Clickable blurred backdrop kept separate so backdrop-filter does not clip the fixed drawer */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 max-w-xs w-full h-[100dvh] bg-white shadow-2xl z-10 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain flex flex-col justify-between gc-drawer-left">
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-gray-100">
                  <GlowsLogo size="xs" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 rounded-md text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Mobile Search Input */}
                <form onSubmit={handleSearchSubmit} className="mt-4">
                  <div className="flex items-center bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                    <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="search"
                      enterKeyHint="search"
                      aria-label="Search collections"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search collections..."
                      className="w-full bg-transparent border-none p-0 text-base sm:text-sm text-brand-charcoal focus:ring-0 focus-visible:outline-none"
                    />
                  </div>
                </form>

                {/* Navigation Links */}
                <div className="mt-5 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider text-brand-charcoal hover:bg-brand-emerald-50 hover:text-brand-emerald-700 transition"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>

                {/* Mobile Quick Actions: Wishlist & Bag */}
                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-center">
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-700 text-xs font-bold"
                  >
                    <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                    <span>Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ""}</span>
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-800 text-xs font-bold"
                  >
                    <ShoppingBag className="w-4 h-4 text-emerald-700" />
                    <span>Bag {cartCount > 0 ? `(${cartCount})` : ""}</span>
                  </Link>
                </div>
              </div>

              {/* Mobile Footer / Concierge */}
              <div className="pt-6 border-t border-gray-100 space-y-3 text-xs">
                <div className="flex items-center space-x-2 text-gray-500 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Kaduna, Nigeria</span>
                </div>

                <a
                  href="https://wa.me/2348078043667"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold tracking-wider uppercase shadow transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>WhatsApp: 08078043667</span>
                </a>

                {auth.user ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-2 text-xs text-brand-emerald-800 font-bold"
                  >
                    My Account Dashboard
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-2 text-center font-semibold pt-1">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 border border-brand-emerald-700 rounded-lg text-brand-emerald-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 bg-brand-emerald-700 rounded-lg text-white"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-brand-gold/20 shadow-sm pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-20">
          
          {/* Left: Mobile hamburger & search */}
          <div className="flex items-center space-x-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-brand-charcoal hover:text-brand-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500 rounded-md"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-brand-charcoal hover:text-brand-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500 rounded-md"
              aria-label="Search catalogue"
              aria-expanded={searchOpen}
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Brand Logo (Full Logo) */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
              <GlowsLogo size="sm" />
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-4 2xl:space-x-6 text-[11px] font-medium uppercase tracking-wider text-brand-charcoal">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="whitespace-nowrap hover:text-brand-emerald-700 transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand-gold after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 after:ease-ease-out-expo"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Compact nav for intermediate screens (lg) */}
          <nav className="hidden lg:flex xl:hidden items-center space-x-3.5 text-[11px] font-medium uppercase tracking-wider text-brand-charcoal">
            {navLinks.slice(0, 6).map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="whitespace-nowrap hover:text-brand-emerald-700 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/contact"
              className="whitespace-nowrap hover:text-brand-emerald-700 transition-colors"
            >
              Contact
            </Link>
          </nav>

          {/* Right Action Icons & WhatsApp Concierge */}
          <div className="flex items-center space-x-2.5 sm:space-x-3.5 shrink-0">
            {/* WhatsApp Concierge Pill */}
            <a
              href="https://wa.me/2348078043667?text=Hello%20Glows%20Collections,%20I%20would%20like%20to%20inquire%20about%20an%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold tracking-wide transition-colors shadow-sm whitespace-nowrap"
              title="Chat directly with Kaduna atelier"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
              <span>08078043667</span>
            </a>

            {/* Desktop Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden lg:flex items-center text-brand-charcoal hover:text-brand-emerald-700 transition-colors p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500 rounded-md"
              aria-label="Search catalogue"
              aria-expanded={searchOpen}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Icon */}
            <Link
              href="/wishlist"
              className="text-brand-charcoal hover:text-brand-emerald-700 transition p-1 relative"
              aria-label="Wishlist"
              title="Saved pieces"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* In-App Activity & Notifications Bell */}
            <NotificationBell />

            {/* User Account */}
            {auth.user ? (
              <Link
                href="/dashboard"
                className="flex items-center space-x-1 text-xs font-semibold text-brand-emerald-800 hover:text-brand-emerald-950 transition-colors p-1 whitespace-nowrap"
              >
                <User className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline">{auth.user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-brand-charcoal hover:text-brand-emerald-700 transition-colors flex items-center space-x-1 text-xs font-semibold p-1 whitespace-nowrap"
              >
                <User className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {/* Shopping Bag */}
            <Link
              href="/cart"
              className="relative flex items-center text-brand-charcoal hover:text-brand-emerald-700 transition p-1.5"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-6 h-6 text-brand-emerald-800" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-gold text-brand-charcoal text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="bg-brand-cream/80 border-t border-brand-gold/20 py-3.5 px-4 sm:px-8 gc-panel-reveal">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center space-x-3">
            <Search className="w-5 h-5 text-brand-emerald-700 flex-shrink-0" />
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Search collections"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ready-to-wear, fabrics, pleated skirts, fascinators, auto-gele..."
              className="w-full bg-transparent border-none focus:ring-0 focus-visible:outline-none text-base sm:text-sm text-brand-charcoal placeholder-gray-500"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-brand-emerald-700 text-white rounded text-xs font-semibold hover:bg-brand-emerald-800 active:scale-[0.97] transition-[transform,background-color] duration-150 shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-xs uppercase font-medium text-gray-600 hover:text-gray-900 ml-2 shrink-0"
            >
              Close
            </button>
          </form>
        </div>
      )}
    </header>
    {mobileDrawer}
    </>
  );
}
