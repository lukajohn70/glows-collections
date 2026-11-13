import React, { PropsWithChildren } from "react";
import { usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import AnnouncementBar from "@/Components/Storefront/AnnouncementBar";
import Navbar from "@/Components/Storefront/Navbar";
import Footer from "@/Components/Storefront/Footer";
import Toaster from "@/Components/Storefront/Toaster";
import { NotificationProvider } from "@/Contexts/NotificationContext";
import { WishlistProvider } from "@/Contexts/WishlistContext";

interface StorefrontLayoutProps {
  cartCount?: number;
}

export default function StorefrontLayout({
  children,
  cartCount,
}: PropsWithChildren<StorefrontLayoutProps>) {
  const pageProps = usePage<PageProps>().props;
  const effectiveCartCount = cartCount !== undefined ? cartCount : (pageProps.cartCount ?? 0);

  return (
    <NotificationProvider>
      <WishlistProvider>
        <div className="min-h-screen flex flex-col bg-brand-cream/30 selection:bg-brand-gold selection:text-brand-charcoal">
          <AnnouncementBar />
          <Navbar cartCount={effectiveCartCount} />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </div>
      </WishlistProvider>
    </NotificationProvider>
  );
}
