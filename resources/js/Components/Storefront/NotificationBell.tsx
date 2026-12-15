import React, { useState, useRef, useEffect } from "react";
import { Link } from "@inertiajs/react";
import { useNotification, InAppNotification } from "@/Contexts/NotificationContext";
import {
  Bell,
  ShoppingBag,
  Heart,
  Package,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Trash2,
  CheckCheck,
  ArrowRight,
} from "lucide-react";

export default function NotificationBell() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearHistory,
  } = useNotification();

  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const formatTimeAgo = (timestamp: number) => {
    const elapsed = Math.floor((Date.now() - timestamp) / 1000);
    if (elapsed < 60) return "Just now";
    if (elapsed < 3600) return `${Math.floor(elapsed / 60)}m ago`;
    if (elapsed < 86400) return `${Math.floor(elapsed / 3600)}h ago`;
    return `${Math.floor(elapsed / 86400)}d ago`;
  };

  const getIcon = (type: InAppNotification["type"]) => {
    switch (type) {
      case "cart":
        return <ShoppingBag className="w-4 h-4 text-brand-emerald-700" />;
      case "wishlist":
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case "order":
        return <Package className="w-4 h-4 text-brand-gold" />;
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
      default:
        return <Sparkles className="w-4 h-4 text-brand-gold" />;
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Toggle Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
        }}
        className="text-brand-charcoal hover:text-brand-emerald-700 transition-colors p-1 relative rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500"
        aria-label="Activity & Notifications"
        aria-expanded={isOpen}
        title="In-app notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-brand-emerald-700 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-[min(22rem,calc(100vw-2rem))] sm:w-96 bg-white/98 backdrop-blur-md rounded-2xl shadow-2xl border border-brand-gold/30 z-50 overflow-hidden text-brand-charcoal gc-popover-tr">
          {/* Header */}
          <div className="px-4 py-3 bg-brand-cream/70 border-b border-brand-gold/20 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-serif text-sm font-bold text-brand-charcoal">
                Atelier Activity
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-emerald-100 text-brand-emerald-800">
                  {unreadCount} new
                </span>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllAsRead()}
                    className="text-[11px] text-brand-emerald-700 hover:text-brand-emerald-900 font-semibold flex items-center"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3.5 h-3.5 mr-1" />
                    Read all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => clearHistory()}
                  className="text-gray-500 hover:text-rose-600 transition-colors p-1"
                  aria-label="Clear notification history"
                  title="Clear notification history"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Body List */}
          <div className="max-h-80 overflow-y-auto overscroll-contain divide-y divide-gray-100">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-brand-gold mx-auto opacity-70" />
                <p className="font-serif text-sm font-medium text-brand-charcoal">
                  No activity yet
                </p>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Pieces you add to your shopping bag or wishlist will be tracked here.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsOpen(false)}
                  className="inline-block mt-2 text-xs font-semibold uppercase tracking-wider text-brand-emerald-800 hover:underline"
                >
                  Explore Collection &rarr;
                </Link>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markAsRead(notif.id)}
                  className={`p-3.5 flex items-start space-x-3 transition hover:bg-brand-cream/30 ${
                    !notif.read ? "bg-brand-emerald-50/30" : ""
                  }`}
                >
                  {/* Thumbnail / Icon */}
                  {notif.image ? (
                    <img
                      src={notif.image}
                      alt=""
                      className="w-10 h-12 object-cover rounded border border-gray-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-cream border border-brand-gold/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {getIcon(notif.type)}
                    </div>
                  )}

                  {/* Body */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <h5 className="font-serif text-xs font-bold text-brand-charcoal truncate">
                        {notif.title}
                      </h5>
                      <span className="text-[10px] text-gray-400 flex-shrink-0 ml-2">
                        {formatTimeAgo(notif.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>

                    {notif.actionLabel && notif.actionHref && (
                      <div className="pt-1">
                        <Link
                          href={notif.actionHref}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-brand-emerald-800 hover:underline"
                        >
                          <span>{notif.actionLabel}</span>
                          <ArrowRight className="w-2.5 h-2.5 ml-1" />
                        </Link>
                      </div>
                    )}
                  </div>

                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-brand-emerald-700 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Quick Shortcuts Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 bg-gray-50/90 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <Link
                href="/cart"
                onClick={() => setIsOpen(false)}
                className="hover:text-brand-emerald-700 font-semibold"
              >
                Shopping Bag &rarr;
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setIsOpen(false)}
                className="hover:text-brand-emerald-700 font-semibold"
              >
                Wishlist &rarr;
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
