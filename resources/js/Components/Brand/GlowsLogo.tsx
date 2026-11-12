import React from "react";

interface GlowsLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  inverted?: boolean;
  iconOnly?: boolean;
}

export default function GlowsLogo({
  className = "",
  size = "md",
  inverted = false,
  iconOnly = false,
}: GlowsLogoProps) {
  if (iconOnly) {
    const iconSizes = {
      xs: "h-6 w-6",
      sm: "h-8 w-8",
      md: "h-11 w-11",
      lg: "h-16 w-16",
      xl: "h-24 w-24",
    };

    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <img
          src="/images/icon-sm.png"
          alt="Glows Collections Emblem"
          className={`${iconSizes[size]} object-contain drop-shadow-sm transition-transform duration-300 hover:scale-105 shrink-0`}
          loading="eager"
        />
      </div>
    );
  }

  // Full Logo
  const fullLogoSizes = {
    xs: "h-8 w-auto max-w-[90px]",
    sm: "h-11 w-auto max-w-[130px]",
    md: "h-14 sm:h-16 w-auto max-w-[180px]",
    lg: "h-20 sm:h-24 w-auto max-w-[240px]",
    xl: "h-28 sm:h-32 w-auto max-w-[320px]",
  };

  const imageSrc = size === "xl" || size === "lg" ? "/images/full-logo.png" : "/images/full-logo-sm.png";

  return (
    <div
      className={`inline-flex items-center justify-center transition-all duration-300 ${
        inverted
          ? "bg-white/95 px-3 py-1.5 rounded-xl shadow-sm border border-brand-gold/40 hover:bg-white"
          : "hover:opacity-95"
      } ${className}`}
    >
      <img
        src={imageSrc}
        alt="Glows Collections - Timeless Elegance, Beautifully Crafted"
        className={`${fullLogoSizes[size]} object-contain shrink-0`}
        loading="eager"
      />
    </div>
  );
}
