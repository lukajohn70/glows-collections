import React from "react";

interface GlowsLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  inverted?: boolean;
  withTagline?: boolean;
  iconOnly?: boolean;
}

export default function GlowsLogo({
  className = "",
  size = "md",
  inverted = false,
  withTagline = true,
  iconOnly = false,
}: GlowsLogoProps) {
  const imgSizes = {
    xs: "h-6 w-6",
    sm: "h-8 w-8",
    md: "h-11 w-11",
    lg: "h-16 w-16",
  };

  const textSizes = {
    xs: "text-sm",
    sm: "text-base",
    md: "text-xl",
    lg: "text-2xl sm:text-3xl",
  };

  return (
    <div className={`flex items-center space-x-2.5 ${className}`}>
      {/* Brand Emblem Image */}
      <img
        src="/images/logo-sm.png"
        alt="Glows Collections Emblem"
        className={`${imgSizes[size]} object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0`}
        loading="eager"
      />

      {!iconOnly && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center space-x-1.5 leading-none">
            <span
              className={`font-serif tracking-widest font-bold uppercase transition-colors ${
                inverted ? "text-white" : "text-brand-emerald-700"
              } ${textSizes[size]}`}
            >
              Glows
            </span>
            <span
              className={`font-serif tracking-widest font-light uppercase transition-colors ${
                inverted ? "text-brand-gold-300" : "text-brand-gold"
              } ${textSizes[size]}`}
            >
              Collections
            </span>
          </div>

          {withTagline && size !== "xs" && (
            <div className="flex items-center space-x-1.5 mt-1 leading-none">
              <span className={`h-px w-2.5 ${inverted ? "bg-brand-gold-300/40" : "bg-brand-gold/60"}`} />
              <span
                className={`text-[8.5px] uppercase tracking-[0.22em] font-sans font-medium ${
                  inverted ? "text-white/70" : "text-brand-charcoal/70"
                }`}
              >
                Timeless Elegance
              </span>
              <span className={`h-px w-2.5 ${inverted ? "bg-brand-gold-300/40" : "bg-brand-gold/60"}`} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
