import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from "react";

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
  exiting?: boolean;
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
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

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
      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timerId);
    }
  };

  const dismissToast = (id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }

    setActiveToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );

    window.setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== id));
    }, 250);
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

const defaultNotificationValue: NotificationContextValue = {
  notifications: [],
  activeToasts: [],
  unreadCount: 0,
  notify: () => {},
  dismissToast: () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  clearHistory: () => {},
};

export function useNotification() {
  const context = useContext(NotificationContext);
  return context || defaultNotificationValue;
}
