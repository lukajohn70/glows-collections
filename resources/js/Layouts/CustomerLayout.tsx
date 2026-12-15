import React, { PropsWithChildren } from "react";
import { Link, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import {
  User,
  ShoppingBag,
  FileText,
  LogOut,
  MapPin,
  Heart,
  ChevronRight,
  Scissors,
  Crown,
} from "lucide-react";

interface CustomerLayoutProps {
  title?: string;
}

export default function CustomerLayout({
  children,
  title,
}: PropsWithChildren<CustomerLayoutProps>) {
  const { url, props } = usePage<PageProps>();
  const { auth } = props;

  const customerNav = [
    { name: "My Dashboard", href: "/dashboard", active: url === "/dashboard", icon: User },
    { name: "Order History", href: "/customer/orders", active: url.startsWith("/customer/orders"), icon: ShoppingBag },
    { name: "My Invoices & Receipts", href: "/customer/invoices", active: url.startsWith("/customer/invoices"), icon: FileText },
    { name: "My Measurements", href: "/customer/measurements", active: url.startsWith("/customer/measurements"), icon: Scissors },
    { name: "VIP Loyalty & Rewards", href: "/customer/loyalty", active: url.startsWith("/customer/loyalty"), icon: Crown },
    { name: "Wishlist", href: "/wishlist", active: url === "/wishlist", icon: Heart },
    { name: "Profile Settings", href: "/profile", active: url === "/profile", icon: MapPin },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Account Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-4 min-w-0 flex-1">
            <div className="w-14 h-14 bg-brand-emerald-100 text-brand-emerald-800 rounded-full flex items-center justify-center font-serif text-2xl font-bold border border-brand-emerald-300 shrink-0">
              {Array.from(auth.user.name.trim())[0]?.toUpperCase() || "G"}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs uppercase tracking-widest text-brand-gold-700 font-semibold">
                Client Portal
              </span>
              <h1 className="text-2xl font-serif font-bold text-brand-charcoal [overflow-wrap:anywhere]">
                Welcome, {auth.user.name}
              </h1>
              <p className="text-xs text-gray-600 [overflow-wrap:anywhere]">{auth.user.email}</p>
            </div>
          </div>

          <Link
            href="/logout"
            method="post"
            as="button"
            className="flex items-center space-x-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold py-2 px-4 rounded-lg border border-rose-200 hover:bg-rose-50 active:scale-[0.97] transition-[transform,background-color] duration-150 shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </Link>
        </div>

        {/* Portal Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Nav */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 space-y-1">
              {customerNav.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                      item.active
                        ? "bg-brand-emerald-800 text-white font-semibold"
                        : "text-gray-600 hover:text-brand-charcoal hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-brand-gold shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </aside>

          {/* Right Main Area */}
          <main className="lg:col-span-9 space-y-6 min-w-0">
            {children}
          </main>
        </div>
      </div>
    </StorefrontLayout>
  );
}
