import React, { PropsWithChildren, useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import { PageProps } from "@/types";
import AnnouncementBar from "@/Components/Storefront/AnnouncementBar";
import Navbar from "@/Components/Storefront/Navbar";
import Footer from "@/Components/Storefront/Footer";
import Toaster from "@/Components/Storefront/Toaster";
import WhatsAppConciergeButton from "@/Components/Storefront/WhatsAppConciergeButton";
import { useNotification } from "@/Contexts/NotificationContext";

interface StorefrontLayoutProps {
  cartCount?: number;
}

function InertiaFlashToastListener() {
  const { flash } = usePage<PageProps>().props;
  const { notify } = useNotification();
  const lastFlashRef = useRef<string | null>(null);

  useEffect(() => {
    if (!flash) return;

    if (flash.success && flash.success !== lastFlashRef.current) {
      lastFlashRef.current = flash.success;
      const isCart =
        flash.success.toLowerCase().includes("bag") ||
        flash.success.toLowerCase().includes("cart");
      notify({
        type: isCart ? "cart" : "success",
        title: isCart ? "Shopping Bag Updated" : "Success",
        message: flash.success,
        actionLabel: isCart ? "View Bag" : undefined,
        actionHref: isCart ? "/cart" : undefined,
      });
    }

    if (flash.error && flash.error !== lastFlashRef.current) {
      lastFlashRef.current = flash.error;
      notify({
        type: "error",
        title: "Attention",
        message: flash.error,
      });
    }
  }, [flash]);

  return null;
}

export default function StorefrontLayout({
  children,
  cartCount,
}: PropsWithChildren<StorefrontLayoutProps>) {
  const pageProps = usePage<PageProps>().props;
  const effectiveCartCount =
    cartCount !== undefined ? cartCount : (pageProps.cartCount ?? 0);

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream/30 selection:bg-brand-gold selection:text-brand-charcoal">
      <InertiaFlashToastListener />
      <AnnouncementBar />
      <Navbar cartCount={effectiveCartCount} />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppConciergeButton />
      <Toaster />
    </div>
  );
}
