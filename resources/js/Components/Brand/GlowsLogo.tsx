import React from "react";

interface GlowsLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

export default function GlowsLogo({
  className = "",
  size = "md",
  inverted = false,
}: GlowsLogoProps) {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl md:text-4xl",
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="flex items-center space-x-2">
        <span
          className={`font-serif tracking-widest font-bold uppercase transition-colors ${
            inverted ? "text-white" : "text-brand-emerald-500"
          } ${sizeClasses[size]}`}
        >
          Glows
        </span>
        <span
          className={`font-serif tracking-widest font-light uppercase transition-colors ${
            inverted ? "text-brand-gold-300" : "text-brand-gold"
          } ${sizeClasses[size]}`}
        >
          Collections
        </span>
      </div>
      <div className="flex items-center space-x-2 mt-0.5">
        <span className={`h-px w-4 ${inverted ? "bg-brand-gold-300/40" : "bg-brand-gold/50"}`} />
        <span
          className={`text-[9px] uppercase tracking-[0.25em] font-sans ${
            inverted ? "text-white/70" : "text-brand-charcoal/70"
          }`}
        >
          Timeless Elegance
        </span>
        <span className={`h-px w-4 ${inverted ? "bg-brand-gold-300/40" : "bg-brand-gold/50"}`} />
      </div>
    </div>
  );
}
