"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";

export function PerfumeBottleSpinner({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="relative h-24 w-20">
        <svg
          viewBox="0 0 80 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <clipPath id="sidr-bottle-cavity">
              <rect x="17" y="32" width="46" height="54" rx="4" />
            </clipPath>
            <linearGradient id="sidr-amber-liquid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2C48A" />
              <stop offset="55%" stopColor="#B8965A" />
              <stop offset="100%" stopColor="#7C5E2A" />
            </linearGradient>
          </defs>

          {/* Cap & Atomizer Neck */}
          <rect x="29" y="6" width="22" height="12" fill="#B8965A" />
          <rect x="31" y="18" width="18" height="4" fill="#141414" />
          <rect
            x="33"
            y="22"
            width="14"
            height="8"
            fill="#FAF8F5"
            stroke="#141414"
            strokeWidth="1.5"
          />

          {/* Outer Glass Flacon */}
          <rect
            x="15"
            y="30"
            width="50"
            height="58"
            rx="5"
            fill="#FAF8F5"
            stroke="#141414"
            strokeWidth="2"
          />

          {/* Animated Filling Amber Perfume Liquid */}
          <g clipPath="url(#sidr-bottle-cavity)">
            <motion.rect
              x="16"
              width="48"
              height="56"
              fill="url(#sidr-amber-liquid)"
              initial={{ y: 86 }}
              animate={{ y: [86, 36, 36, 86] }}
              transition={{
                duration: 2.1,
                times: [0, 0.55, 0.85, 1],
                repeat: Infinity,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
            <motion.rect
              x="16"
              width="48"
              height="2"
              fill="#FAF8F5"
              fillOpacity="0.45"
              initial={{ y: 86 }}
              animate={{ y: [86, 36, 36, 86] }}
              transition={{
                duration: 2.1,
                times: [0, 0.55, 0.85, 1],
                repeat: Infinity,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </g>

          {/* Center Minimalist Gold Emblem */}
          <path
            d="M40 48C41.4 53.6 43.8 56 49.4 57.4C43.8 58.8 41.4 61.2 40 66.8C38.6 61.2 36.2 58.8 30.6 57.4C36.2 56 38.6 53.6 40 48Z"
            fill="#FAF8F5"
            fillOpacity="0.9"
            stroke="#141414"
            strokeOpacity="0.3"
            strokeWidth="0.8"
          />
        </svg>
      </div>
      {label && (
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted">
          {label}
        </p>
      )}
    </div>
  );
}

/**
 * Single initial session splash (650ms).
 * Route transitions rely solely on Next.js src/app/loading.tsx so the loader never renders twice.
 */
export function NavigationLoader() {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    try {
      const seen = sessionStorage.getItem("sidr_intro_seen");
      if (!seen) {
        sessionStorage.setItem("sidr_intro_seen", "1");
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 650);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const brandName =
    locale === "ar" ? settings.brandNameAr : settings.brandNameEn;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas/95 backdrop-blur-sm pointer-events-none"
        >
          <PerfumeBottleSpinner label={brandName} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
