import React, { PropsWithChildren } from "react";
import AnnouncementBar from "@/Components/Storefront/AnnouncementBar";
import Navbar from "@/Components/Storefront/Navbar";
import Footer from "@/Components/Storefront/Footer";

interface StorefrontLayoutProps {
  cartCount?: number;
}

export default function StorefrontLayout({
  children,
  cartCount = 0,
}: PropsWithChildren<StorefrontLayoutProps>) {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream/30 selection:bg-brand-gold selection:text-brand-charcoal">
      <AnnouncementBar />
      <Navbar cartCount={cartCount} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
