"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RevealSection({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.65, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.07,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GoldProgressBar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={cn("h-[3px] w-full overflow-hidden bg-border", className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.55, ease: LUXURY_EASE }}
        className="h-full bg-gold"
      />
    </div>
  );
}

export function FloatingUtilities() {
  const pathname = usePathname();
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const [showTop, setShowTop] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isPdp = pathname.startsWith("/products/");
  const waClean = settings.whatsappNumber.replace(/\D/g, "");

  return (
    <div
      className={cn(
        "fixed end-4 z-30 flex flex-col items-center gap-2.5 transition-all sm:end-6",
        isPdp ? "bottom-24 lg:bottom-6" : "bottom-5"
      )}
    >
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 8 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={locale === "ar" ? "الرجوع للأعلى" : "Back to top"}
            className="flex h-11 w-11 items-center justify-center border border-border bg-canvas/95 text-ink shadow-sm backdrop-blur-sm hover:border-gold hover:text-gold transition-colors"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
          </motion.button>
        )}
      </AnimatePresence>

      <a
        href={`https://wa.me/${waClean}`}
        target="_blank"
        rel="noreferrer"
        aria-label={locale === "ar" ? "تحدث معنا عبر واتساب" : "Chat on WhatsApp"}
        className="flex h-11 w-11 items-center justify-center border border-gold/60 bg-ink text-canvas shadow-sm hover:bg-gold hover:border-gold transition-colors"
      >
        <MessageCircle className="h-4 w-4 text-gold group-hover:text-canvas" strokeWidth={1.6} />
      </a>
    </div>
  );
}
