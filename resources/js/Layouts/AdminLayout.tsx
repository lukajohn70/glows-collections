import React, { PropsWithChildren, useState } from "react";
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
  Menu,
  X,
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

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

  const sidebarContent = (onNavigate?: () => void) => (
    <>
      <div>
        {/* Logo */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between md:justify-center">
          <Link href="/admin/dashboard" onClick={onNavigate}>
            <GlowsLogo size="sm" inverted={true} />
          </Link>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Close navigation menu"
              className="md:hidden text-gray-300 hover:text-white p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
            >
              <X className="w-5 h-5" />
            </button>
          )}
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
                onClick={onNavigate}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  item.active
                    ? "bg-brand-emerald-800 text-white font-semibold"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <Icon className="w-4 h-4 text-brand-gold shrink-0" />
                  <span className="truncate">{item.name}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="bg-amber-500 text-brand-charcoal text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums shrink-0">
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
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-xs text-brand-gold hover:text-brand-gold-300 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>Open Public Storefront</span>
        </Link>

        <div className="flex items-center justify-between gap-2 pt-2 text-xs border-t border-white/5">
          <div className="min-w-0">
            <div className="text-white font-medium truncate">{auth.user.name}</div>
            <div className="text-[10px] text-gray-400 truncate">{auth.user.email}</div>
          </div>
          <Link
            href="/logout"
            method="post"
            as="button"
            className="text-gray-300 hover:text-rose-400 p-1.5 shrink-0"
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-brand-charcoal text-white flex-shrink-0 flex-col justify-between border-r border-brand-gold/20">
        {sidebarContent()}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] h-[100dvh] z-10 bg-brand-charcoal text-white flex flex-col justify-between border-r border-brand-gold/20 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] gc-drawer-left">
            {sidebarContent(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin navigation"
              aria-expanded={mobileSidebarOpen}
              className="md:hidden p-2 -ml-1 rounded-md text-brand-charcoal hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-serif font-semibold text-brand-charcoal truncate">
              {title || "Finance & Payments Administration"}
            </h1>
          </div>
          <div className="flex items-center space-x-3 text-xs text-gray-500 shrink-0">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
              Verified Financial Ledger Active
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 overflow-y-auto overscroll-contain min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
