import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useNotification } from "@/Contexts/NotificationContext";

export interface WishlistItem {
  id: number;
  name: string;
  slug: string;
  division?: string;
  base_price?: string | number;
  primary_image?: string;
  category?: { name: string };
  addedAt?: number;
}

interface WishlistContextValue {
  wishlist: WishlistItem[];
  wishlistCount: number;
  isInWishlist: (id: number) => boolean;
  toggleWishlist: (product: WishlistItem) => void;
  removeFromWishlist: (id: number) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

const WISHLIST_STORAGE_KEY = "glows_customer_wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { notify } = useNotification();
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
      }
    } catch (e) {
      console.warn("Failed to load wishlist from localStorage", e);
    }
    return [];
  });

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
      }
    } catch (e) {
      console.warn("Failed to save wishlist to localStorage", e);
    }
  }, [wishlist]);

  const isInWishlist = (id: number) => {
    return wishlist.some((item) => item.id === id);
  };

  const toggleWishlist = (product: WishlistItem) => {
    const exists = isInWishlist(product.id);
    if (exists) {
      setWishlist((prev) => prev.filter((item) => item.id !== product.id));
      notify({
        type: "info",
        title: "Removed from Wishlist",
        message: `${product.name} has been removed from your saved pieces.`,
        duration: 3500,
      });
    } else {
      const newItem: WishlistItem = {
        ...product,
        addedAt: Date.now(),
      };
      setWishlist((prev) => [newItem, ...prev]);
      notify({
        type: "wishlist",
        title: "Saved to Wishlist",
        message: `${product.name} is now saved in your wishlist.`,
        image: product.primary_image,
        actionLabel: "View Wishlist",
        actionHref: "/wishlist",
        duration: 5000,
      });
    }
  };

  const removeFromWishlist = (id: number) => {
    const item = wishlist.find((i) => i.id === id);
    setWishlist((prev) => prev.filter((i) => i.id !== id));
    if (item) {
      notify({
        type: "info",
        title: "Removed from Wishlist",
        message: `${item.name} was removed from your wishlist.`,
        duration: 3000,
      });
    }
  };

  const clearWishlist = () => {
    setWishlist([]);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(WISHLIST_STORAGE_KEY);
      }
    } catch (e) {}
    notify({
      type: "info",
      title: "Wishlist Cleared",
      message: "All saved pieces have been cleared.",
      duration: 3000,
    });
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

const defaultWishlistValue: WishlistContextValue = {
  wishlist: [],
  wishlistCount: 0,
  isInWishlist: () => false,
  toggleWishlist: () => {},
  removeFromWishlist: () => {},
  clearWishlist: () => {},
};

export function useWishlist() {
  const context = useContext(WishlistContext);
  return context || defaultWishlistValue;
}
