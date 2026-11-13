import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from "react";
import { usePage } from "@inertiajs/react";

export type NotificationType = "cart" | "wishlist" | "success" | "error" | "info" | "order";

export interface InAppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  image?: string;
  timestamp: number;
  read: boolean;
}

export interface NotifyOptions {
  type?: NotificationType;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  image?: string;
  duration?: number;
}

interface NotificationContextValue {
  notifications: InAppNotification[];
  activeToasts: InAppNotification[];
  unreadCount: number;
  notify: (options: NotifyOptions) => void;
  dismissToast: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearHistory: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

const STORAGE_KEY = "glows_notifications_history";
const MAX_HISTORY = 30;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
      }
    } catch (e) {
      console.warn("Failed to read notification history from localStorage", e);
    }
    return [];
  });

  const [activeToasts, setActiveToasts] = useState<InAppNotification[]>([]);
  const lastFlashRef = useRef<string | null>(null);

  // Sync history to localStorage
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications.slice(0, MAX_HISTORY)));
      }
    } catch (e) {
      console.warn("Failed to persist notification history", e);
    }
  }, [notifications]);

  const notify = ({
    type = "info",
    title,
    message,
    actionLabel,
    actionHref,
    image,
    duration = 4500,
  }: NotifyOptions) => {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newNotif: InAppNotification = {
      id,
      type,
      title,
      message,
      actionLabel,
      actionHref,
      image,
      timestamp: Date.now(),
      read: false,
    };

    // Add to active floating toasts
    setActiveToasts((prev) => [newNotif, ...prev.slice(0, 3)]); // Keep max 4 on screen

    // Add to persistent in-app activity history
    setNotifications((prev) => [newNotif, ...prev.filter((n) => n.id !== id)].slice(0, MAX_HISTORY));

    // Auto dismiss toast after duration
    if (duration > 0) {
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    }
  };

  const dismissToast = (id: string) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearHistory = () => {
    setNotifications([]);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Intercept Inertia flash messages (flash.success or flash.error) and show toast
  const page = usePage<any>();
  const flash = page?.props?.flash;

  useEffect(() => {
    if (!flash) return;

    if (flash.success && flash.success !== lastFlashRef.current) {
      lastFlashRef.current = flash.success;
      // Determine if cart related
      const isCart = flash.success.toLowerCase().includes("bag") || flash.success.toLowerCase().includes("cart");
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

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        activeToasts,
        unreadCount,
        notify,
        dismissToast,
        markAsRead,
        markAllAsRead,
        clearHistory,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
}
