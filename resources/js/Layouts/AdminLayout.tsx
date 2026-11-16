import React, { PropsWithChildren } from "react";
import { Link, usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import GlowsLogo from "@/Components/Brand/GlowsLogo";
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  PlusCircle,
  ExternalLink,
  LogOut,
  Building,
  ShieldCheck,
  CheckCircle,
  ShoppingBag,
  Package,
  Boxes,
  Tag,
  Sparkles,
  Ticket,
  Settings,
} from "lucide-react";

interface AdminLayoutProps {
  title?: string;
  pendingTransfersCount?: number;
}

export default function AdminLayout({
  children,
  title,
  pendingTransfersCount = 0,
}: PropsWithChildren<AdminLayoutProps>) {
  const { url, props } = usePage<PageProps>();
  const { auth } = props;

  const navItems = [
    {
      name: "Dashboard & Metrics",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: url === "/admin/dashboard",
    },
    {
      name: "Products & Media",
      href: "/admin/products",
      icon: Package,
      active: url.startsWith("/admin/products"),
    },
    {
      name: "Inventory & Stock",
      href: "/admin/inventory",
      icon: Boxes,
      active: url.startsWith("/admin/inventory"),
    },
    {
      name: "Categories",
      href: "/admin/categories",
      icon: Tag,
      active: url.startsWith("/admin/categories"),
    },
    {
      name: "Collections & Drops",
      href: "/admin/collections",
      icon: Sparkles,
      active: url.startsWith("/admin/collections"),
    },
    {
      name: "Orders & Fulfilment",
      href: "/admin/orders",
      icon: ShoppingBag,
      active: url.startsWith("/admin/orders"),
    },
    {
      name: "Invoices Management",
      href: "/admin/invoices",
      icon: FileText,
      active: url.startsWith("/admin/invoices") && !url.includes("create"),
    },
    {
      name: "Create Assisted Invoice",
      href: "/admin/invoices/create",
      icon: PlusCircle,
      active: url === "/admin/invoices/create",
    },
    {
      name: "Bank Transfer Queue",
      href: "/admin/bank-transfers",
      icon: Building,
      active: url.startsWith("/admin/bank-transfers"),
      badge: pendingTransfersCount > 0 ? pendingTransfersCount : undefined,
    },
    {
      name: "Coupons & Discounts",
      href: "/admin/coupons",
      icon: Ticket,
      active: url.startsWith("/admin/coupons"),
    },
    {
      name: "Financial Reports & CSV",
      href: "/admin/reports/financial",
      icon: CreditCard,
      active: url.startsWith("/admin/reports"),
    },
    {
      name: "Settings & Gateway",
      href: "/admin/settings",
      icon: Settings,
      active: url.startsWith("/admin/settings"),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-charcoal text-white flex-shrink-0 flex flex-col justify-between border-r border-brand-gold/20">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-white/10 flex justify-center">
            <Link href="/admin/dashboard">
              <GlowsLogo size="sm" inverted={true} />
            </Link>
          </div>

          <div className="px-4 py-3 text-[10px] uppercase tracking-widest text-brand-gold-300 font-semibold">
            Finance & Admin Console
          </div>

          {/* Navigation */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition ${
                    item.active
                      ? "bg-brand-emerald-800 text-white font-semibold"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className="w-4 h-4 text-brand-gold" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="bg-amber-500 text-brand-charcoal text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Storefront Link */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center space-x-2 text-xs text-brand-gold hover:text-brand-gold-300 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Storefront</span>
          </Link>

          <div className="flex items-center justify-between pt-2 text-xs border-t border-white/5">
            <div className="truncate">
              <div className="text-white font-medium truncate">{auth.user.name}</div>
              <div className="text-[10px] text-gray-500 truncate">{auth.user.email}</div>
            </div>
            <Link
              href="/logout"
              method="post"
              as="button"
              className="text-gray-400 hover:text-rose-400 p-1"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
          <h2 className="text-lg font-serif font-semibold text-brand-charcoal">
            {title || "Finance & Payments Administration"}
          </h2>
          <div className="flex items-center space-x-3 text-xs text-gray-500">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Verified Financial Ledger Active
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6 sm:p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
