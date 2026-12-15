import React, { useEffect, useRef, useState } from "react";
import { Link } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import { ArrowRight, Layers, Sparkles } from "lucide-react";

interface ShowcaseItem {
  id: number;
  name: string;
  slug?: string;
  price: number;
  image: string;
  category: string;
  division?: string;
}

interface Atelier3DShowcaseProps {
  products?: ShowcaseItem[];
}

interface ChapterSpec {
  id: string;
  indexLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  specChip: string;
  depthMetric: string;
  ctaLabel: string;
  ctaHref: string;
  fallbackImage: string;
}

const CHAPTERS: ChapterSpec[] = [
  {
    id: "millinery",
    indexLabel: "01",
    eyebrow: "Chapter I • Sculpted Millinery",
    title: "Architectural Auto-Gele Silhouettes",
    description:
      "Hand-pleated structural crowns engineered to hold crisp radial symmetry from ceremony entrance to final toast.",
    specChip: "360° Structured Pleat Lock",
    depthMetric: "CROWN ELEVATION • +68mm",
    ctaLabel: "Shop Headwear Accents",
    ctaHref: "/shop?category=headwear",
    fallbackImage:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "textiles",
    indexLabel: "02",
    eyebrow: "Chapter II • Pure Italian & Swiss Textiles",
    title: "Precision Decimal-Cut Brocade & Silk",
    description:
      "Order exact yardage down to 0.25 metres. Luminous jacquard threads catch ambient light with liquid fluidity.",
    specChip: "Cut Increment • 0.25 Metres",
    depthMetric: "WEAVE DENSITY • 100% RAW SILK",
    ctaLabel: "Shop Fabrics by Metre",
    ctaHref: "/shop?division=fabrics",
    fallbackImage:
      "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "tailoring",
    indexLabel: "03",
    eyebrow: "Chapter III • Bespoke & Ready-to-Wear",
    title: "Royal Senator & Couture Tailoring",
    description:
      "Custom measurements stored directly on your profile pair with clean shoulder architecture and hand-finished cuffs.",
    specChip: "Saved Measurement Profile",
    depthMetric: "FINISH • ATELIER VERIFIED",
    ctaLabel: "Explore Full Store",
    ctaHref: "/shop",
    fallbackImage:
      "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85",
  },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export default function Atelier3DShowcase({ products = [] }: Atelier3DShowcaseProps) {
  const containerRef = useRef<HTMLElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const badgeTopRef = useRef<HTMLDivElement>(null);
  const badgeBottomRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const angleReadoutRef = useRef<HTMLSpanElement>(null);

  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Pick curated real product photos when available, falling back cleanly
  const chapterImages = CHAPTERS.map((chapter, idx) => {
    if (idx === 0) {
      return (
        products.find((p) => p.category.toLowerCase().includes("head") || p.name.toLowerCase().includes("gele"))
          ?.image || chapter.fallbackImage
      );
    }
    if (idx === 1) {
      return (
        products.find((p) => p.category.toLowerCase().includes("fabric") || p.name.toLowerCase().includes("silk"))
          ?.image || chapter.fallbackImage
      );
    }
    return (
      products.find(
        (p) =>
          p.name.toLowerCase().includes("senator") ||
          (p.division || "").toLowerCase().includes("men")
      )?.image || chapter.fallbackImage
    );
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const container = containerRef.current;
    if (!container) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let targetProgress = 0;
    let currentProgress = 0;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let currentPtrX = 0;
    let currentPtrY = 0;
    let lastTime = performance.now();
    let rafId: number | null = null;
    let lastChapter = 0;

    const computeScrollTarget = () => {
      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(1, container.offsetHeight - window.innerHeight);
      targetProgress = clamp01(-rect.top / scrollableDistance);
    };

    const applyTransforms = (p: number, px: number, py: number) => {
      // Discrete chapter swap only on boundary crossing (avoids per-frame React renders)
      const nextChapter = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (nextChapter !== lastChapter) {
        lastChapter = nextChapter;
        setActiveChapter(nextChapter);
      }

      // Direct GPU-composited progress bar scaleX (zero layout reflow)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p)})`;
      }

      // Continuous camera orbit across scroll progress
      const camYaw = lerp(-16, 14, p) + px * 7;
      const camPitch = lerp(10, -4, p) - py * 5;

      if (angleReadoutRef.current) {
        angleReadoutRef.current.textContent = `${Math.round(camYaw)}° YAW`;
      }

      if (floorRef.current) {
        const floorSpin = lerp(-18, 22, p) + px * 4;
        const floorTilt = lerp(70, 64, p);
        floorRef.current.style.transform = `perspective(1400px) rotateX(${floorTilt}deg) rotateZ(${floorSpin}deg) translate3d(0, 150px, -220px)`;
      }

      if (haloRef.current) {
        const haloShiftX = lerp(-40, 48, p) + px * 25;
        const haloShiftY = lerp(24, -24, p) + py * 20;
        const haloScale = lerp(0.95, 1.15, Math.sin(p * Math.PI));
        haloRef.current.style.transform = `translate3d(${haloShiftX}px, ${haloShiftY}px, -160px) scale(${haloScale})`;
      }

      if (stageRef.current) {
        stageRef.current.style.transform = `rotateY(${camYaw * 0.45}deg) rotateX(${camPitch * 0.45}deg)`;
      }

      // Position the 3 layered plates in genuine 3D space based on focal distance from scroll
      // Centers for each chapter: 0.14 (Ch 1), 0.50 (Ch 2), 0.86 (Ch 3)
      const centers = [0.14, 0.5, 0.86];
      const lateralSpread = window.innerWidth < 640 ? 145 : 250;
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const dist = p - centers[idx]; // negative = upcoming, 0 = hero focal, positive = passed
        const absDist = Math.min(1, Math.abs(dist) / 0.42);
        const focus = 1 - smoothstep(0, 1, absDist);

        // Fan cards in X/Z/rotateY like couture garment plates on an orbital track
        const tx = dist * -lateralSpread + (1 - focus) * (dist < 0 ? 36 : -36);
        const ty = (1 - focus) * 24 - focus * 8;
        const tz = lerp(-210, 75, focus);
        const ry = clamp01(Math.abs(dist) * 1.4) * (dist < 0 ? 24 : -26);
        const rz = dist * -8;
        const scale = lerp(0.76, 1.0, focus);
        const opacity = lerp(0.28, 1, focus);

        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(focus * 30));
      });

      // Front floating telemetry badges at higher Z depth for true parallax separation
      if (badgeTopRef.current) {
        const bx = lerp(-18, 22, p) + px * 18;
        const by = Math.sin(p * Math.PI * 2) * 10 + py * 14;
        badgeTopRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 125px)`;
      }

      if (badgeBottomRef.current) {
        const bx = lerp(24, -18, p) - px * 16;
        const by = Math.cos(p * Math.PI * 2) * -8 - py * 12;
        badgeBottomRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 140px)`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Frame-rate independent exponential smoothing for spring-like momentum
      const factor = 1 - Math.exp(-11 * dt);
      currentProgress += (targetProgress - currentProgress) * factor;
      currentPtrX += (targetPtrX - currentPtrX) * factor;
      currentPtrY += (targetPtrY - currentPtrY) * factor;

      applyTransforms(currentProgress, currentPtrX, currentPtrY);

      const settled =
        Math.abs(targetProgress - currentProgress) < 0.0003 &&
        Math.abs(targetPtrX - currentPtrX) < 0.001 &&
        Math.abs(targetPtrY - currentPtrY) < 0.001;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      computeScrollTarget();
      scheduleTick();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const rect = container.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
      scheduleTick();
    };

    const onPointerLeave = () => {
      targetPtrX = 0;
      targetPtrY = 0;
      scheduleTick();
    };

    computeScrollTarget();
    currentProgress = targetProgress;
    applyTransforms(currentProgress, 0, 0);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    if (finePointer) {
      container.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (finePointer) {
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const jumpToChapter = (idx: number) => {
    if (reducedMotion) {
      setActiveChapter(idx);
      return;
    }
    const container = containerRef.current;
    if (!container) return;
    const containerTop = window.scrollY + container.getBoundingClientRect().top;
    const scrollableDistance = Math.max(1, container.offsetHeight - window.innerHeight);
    const centers = [0.14, 0.5, 0.86];
    window.scrollTo({
      top: containerTop + scrollableDistance * centers[idx],
      behavior: "smooth",
    });
  };

  const chapter = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <section
      id="atelier-3d-runway"
      ref={containerRef}
      aria-label="Interactive 3D Scroll Atelier Runway"
      className={`relative bg-[#0B1411] text-white ${
        reducedMotion ? "py-16" : "h-[260vh]"
      }`}
      style={{ overflowX: "clip" }}
    >
      <div
        className={`${
          reducedMotion
            ? "relative"
            : "sticky top-16 h-[calc(100dvh-4rem)] min-h-[580px] max-h-[860px]"
        } flex items-center overflow-hidden`}
      >
        {/* Ambient Studio Lighting */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background:
              "radial-gradient(circle at 68% 45%, rgba(197, 160, 89, 0.16), transparent 46%), radial-gradient(circle at 22% 75%, rgba(10, 92, 54, 0.35), transparent 52%)",
          }}
        />

        {/* Perspective Architectural Runway Grid Floor (Layer 0) */}
        <div
          ref={floorRef}
          aria-hidden="true"
          className="hidden md:block absolute left-1/2 top-1/2 -ml-[420px] -mt-[260px] w-[840px] h-[520px] pointer-events-none opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(197,160,89,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(197,160,89,0.28) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 74%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 74%)",
            transformOrigin: "center center",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Narrative & Scroll-Synced Chapters */}
            <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-brand-gold/30 text-[11px] uppercase tracking-[0.2em] text-brand-gold-300">
                <Layers className="w-3.5 h-3.5 text-brand-gold" />
                <span>3D Atelier Runway Concept</span>
              </div>

              <div className="space-y-3 min-h-[175px] sm:min-h-[160px]">
                <p className="text-[11px] uppercase tracking-[0.22em] text-emerald-300 font-semibold">
                  {chapter.eyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-serif font-normal leading-[1.12] text-white">
                  {chapter.title}
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 font-light leading-relaxed max-w-md mx-auto lg:mx-0">
                  {chapter.description}
                </p>
              </div>

              {/* Scroll Progress Track & Chapter Tabs */}
              <div className="space-y-3 max-w-md mx-auto lg:mx-0">
                <div className="h-0.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full bg-gradient-to-r from-brand-emerald-400 via-brand-gold to-brand-gold-300 origin-left"
                    style={{ transform: "scaleX(0.15)" }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {CHAPTERS.map((item, idx) => {
                    const isActive = idx === activeChapter;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        className={`text-left px-3 py-2 rounded-lg border transition-colors duration-200 ${
                          isActive
                            ? "bg-white/10 border-brand-gold/60 text-white"
                            : "bg-white/[0.02] border-white/10 text-gray-400 hover:text-gray-200 hover:border-white/20"
                        }`}
                      >
                        <div className="text-[10px] font-mono text-brand-gold tabular-nums">
                          {item.indexLabel}
                        </div>
                        <div className="text-[11px] font-medium truncate">
                          {item.id === "millinery"
                            ? "Auto-Gele"
                            : item.id === "textiles"
                            ? "Raw Silk"
                            : "Senator Cut"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1">
                <Button
                  asChild
                  variant="gold"
                  size="lg"
                  className="uppercase tracking-wider text-xs"
                >
                  <Link href={chapter.ctaHref}>
                    <span>{chapter.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <span className="text-[11px] font-mono text-gray-400 hidden sm:inline-flex items-center gap-1.5 tabular-nums">
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  <span ref={angleReadoutRef}>0° YAW</span>
                </span>
              </div>
            </div>

            {/* Right Column: True 3D Z-Space Multi-Plane Sculpture */}
            <div className="lg:col-span-7 flex items-center justify-center">
              <div
                className="relative w-full max-w-[440px] sm:max-w-[500px] h-[340px] sm:h-[430px]"
                style={{ perspective: "1400px" }}
              >
                <div
                  ref={stageRef}
                  className="relative w-full h-full flex items-center justify-center"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Backlight Emerald/Gold Halo Sphere */}
                  <div
                    ref={haloRef}
                    aria-hidden="true"
                    className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(197,160,89,0.28) 0%, rgba(10,92,54,0.24) 45%, transparent 72%)",
                      transform: "translate3d(0, 0, -160px)",
                    }}
                  />

                  {/* Orbital 3D Garment Plates */}
                  {CHAPTERS.map((item, idx) => (
                    <div
                      key={item.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      onClick={() => jumpToChapter(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          jumpToChapter(idx);
                        }
                      }}
                      aria-label={`Focus ${item.title}`}
                      className="absolute w-[235px] sm:w-[290px] h-[300px] sm:h-[375px] rounded-2xl overflow-hidden border border-brand-gold/45 bg-brand-charcoal shadow-2xl cursor-pointer select-none"
                      style={{
                        transformStyle: reducedMotion ? "flat" : "preserve-3d",
                        backfaceVisibility: "hidden",
                        willChange: reducedMotion ? "auto" : "transform, opacity",
                        opacity: reducedMotion ? (idx === activeChapter ? 1 : 0) : undefined,
                        pointerEvents: reducedMotion && idx !== activeChapter ? "none" : undefined,
                        zIndex: reducedMotion ? (idx === activeChapter ? 20 : 0) : undefined,
                        transition: reducedMotion ? "opacity 200ms ease" : undefined,
                      }}
                    >
                      <img
                        src={chapterImages[idx]}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = "/images/icon-sm.png";
                        }}
                        className="w-full h-full object-cover object-center pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest font-mono text-brand-gold-300">
                          <span className="px-2 py-0.5 rounded bg-black/55 border border-brand-gold/30 backdrop-blur-xs">
                            ACT {item.indexLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/55 text-white/80">
                            3D PLATE
                          </span>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.2em] text-brand-gold-300 font-semibold">
                            {item.specChip}
                          </div>
                          <div className="text-lg sm:text-xl font-serif text-white mt-0.5 leading-snug">
                            {item.title}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Floating High-Z Telemetry Badges (Hover in front of plates) */}
                  <div
                    ref={badgeTopRef}
                    aria-hidden="true"
                    className="hidden sm:flex items-center space-x-2 absolute -top-2 right-2 sm:right-6 px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-brand-gold/40 shadow-xl pointer-events-none"
                    style={{ transform: "translate3d(0, 0, 125px)" }}
                  >
                    <span className="w-2 h-2 rounded-full bg-brand-gold" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-white whitespace-nowrap">
                      {chapter.depthMetric}
                    </span>
                  </div>

                  <div
                    ref={badgeBottomRef}
                    aria-hidden="true"
                    className="hidden sm:flex items-center space-x-2 absolute bottom-2 left-2 sm:left-6 px-3.5 py-2 rounded-xl bg-brand-emerald-950/85 backdrop-blur-md border border-brand-emerald-400/30 shadow-xl pointer-events-none"
                    style={{ transform: "translate3d(0, 0, 140px)" }}
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-200 whitespace-nowrap">
                      {chapter.specChip}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
