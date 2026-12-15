import React from "react";
import { Link } from "@inertiajs/react";
import { useNotification, InAppNotification } from "@/Contexts/NotificationContext";
import {
  ShoppingBag,
  Heart,
  CheckCircle2,
  AlertCircle,
  Package,
  Sparkles,
  X,
  ArrowRight,
} from "lucide-react";

export default function Toaster() {
  const { activeToasts, dismissToast } = useNotification();

  if (activeToasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] sm:bottom-24 sm:right-6 z-50 flex flex-col space-y-3 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-md w-full"
    >
      {activeToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: InAppNotification;
  onDismiss: () => void;
}) {
  const getIcon = () => {
    switch (toast.type) {
      case "cart":
        return <ShoppingBag className="w-5 h-5 text-brand-emerald-700" />;
      case "wishlist":
        return <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />;
      case "order":
        return <Package className="w-5 h-5 text-brand-gold" />;
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-rose-600" />;
      default:
        return <Sparkles className="w-5 h-5 text-brand-gold" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case "cart":
        return "border-brand-emerald-700/40";
      case "wishlist":
        return "border-rose-300";
      case "error":
        return "border-rose-400";
      default:
        return "border-brand-gold/40";
    }
  };

  const [imgError, setImgError] = React.useState(false);

  return (
    <div
      data-exiting={toast.exiting ? "true" : "false"}
      className={`gc-toast pointer-events-auto bg-white/95 backdrop-blur-md rounded-xl border ${getBorderColor()} shadow-2xl p-4 flex items-start space-x-3 text-brand-charcoal ring-1 ring-black/5`}
      role="status"
    >
      {/* Thumbnail or Category Icon */}
      {toast.image && !imgError ? (
        <img
          src={toast.image}
          alt=""
          onError={() => setImgError(true)}
          className="w-12 h-14 object-cover rounded-md border border-gray-100 flex-shrink-0 shadow-sm"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-brand-cream/80 border border-brand-gold/30 flex items-center justify-center flex-shrink-0 shadow-sm">
          {getIcon()}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0 pr-1 space-y-1">
        <div className="flex items-center space-x-1.5">
          {toast.image && <span className="flex-shrink-0">{getIcon()}</span>}
          <h4 className="font-serif text-xs sm:text-sm font-bold text-brand-charcoal tracking-wide truncate">
            {toast.title}
          </h4>
        </div>
        <p className="text-xs text-gray-600 leading-snug line-clamp-2">
          {toast.message}
        </p>

        {/* Action Link / Button */}
        {toast.actionLabel && toast.actionHref && (
          <div className="pt-1.5">
            <Link
              href={toast.actionHref}
              onClick={onDismiss}
              className="inline-flex items-center text-[11px] font-bold uppercase tracking-wider text-brand-emerald-800 hover:text-brand-emerald-950 transition hover:underline"
            >
              <span>{toast.actionLabel}</span>
              <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>
        )}
      </div>

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={onDismiss}
        className="p-1.5 rounded-md text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald-500 flex-shrink-0"
        aria-label="Close notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
