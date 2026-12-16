"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { CurrencyCode } from "@/types/store";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const CURRENCIES: CurrencyCode[] = ["EGP", "SAR", "AED"];

export function StoreHeader() {
  const pathname = usePathname();
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const cart = useStoreUI((s) => s.cart);
  const setLocale = useStoreUI((s) => s.setLocale);
  const setCurrency = useStoreUI((s) => s.setCurrency);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);
  const setSearchOpen = useStoreUI((s) => s.setSearchOpen);
  const isMobileMenuOpen = useStoreUI((s) => s.isMobileMenuOpen);
  const setMobileMenuOpen = useStoreUI((s) => s.setMobileMenuOpen);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const t = dictionary[locale];
  const totalCount = mounted
    ? cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;
  const freeShippingThreshold = formatCurrency(
    settings.freeShippingMin || 2000,
    currency,
    settings.currencyRates,
    locale
  );
  const announcement =
    locale === "ar"
      ? `عينة مجانية ٢ مل مع كل طلب • شحن مجاني للطلبات فوق ${freeShippingThreshold}`
      : `Complimentary 2ml sample with every order • Free shipping over ${freeShippingThreshold}`;

  const navLinks = [
    { href: "/shop", label: t.nav.shop },
    { href: "/shop?category=oud-oriental", label: t.nav.collections },
    { href: "/shop?category=discovery-sets", label: t.nav.discoverySets },
    { href: "/story", label: t.nav.ourStory },
    { href: "/track", label: t.nav.trackOrder },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/98 shadow-[0_1px_0_rgba(20,20,20,0.06)] backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="w-full border-b border-border bg-ink px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-canvas">
        {announcement}
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-1 px-2 sm:px-8">
          {/* Left: Desktop Nav + Mobile Menu Trigger */}
          <div className="flex items-center gap-1 lg:gap-6">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-11 min-w-[44px] items-center justify-center text-ink hover:text-gold transition-colors lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <nav className="hidden items-center gap-6 lg:flex">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:text-gold",
                      active
                        ? "text-ink underline underline-offset-8 decoration-gold"
                        : "text-ink-muted"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: Brand Wordmark */}
          <Link
            href="/"
            className="font-editorial text-base sm:text-2xl font-normal tracking-[0.06em] sm:tracking-[0.14em] text-ink whitespace-nowrap"
          >
            {brandName}
          </Link>

          {/* Right: Currency, Language, Search, Cart */}
          <div className="flex items-center gap-0.5 sm:gap-4">
            {/* Currency Switcher */}
            <div className="hidden sm:flex items-center border border-border">
              {CURRENCIES.map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={cn(
                    "px-2 py-1 text-[10px] font-medium tracking-[0.1em] transition-colors",
                    currency === cur
                      ? "bg-ink text-canvas"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {cur}
                </button>
              ))}
            </div>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex h-11 shrink-0 items-center px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-medium tracking-[0.06em] text-ink whitespace-nowrap hover:text-gold transition-colors"
            >
              {locale === "en" ? "EN | عربي" : "عربي | EN"}
            </button>

            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchTitle}
              className="flex h-11 min-w-[44px] items-center justify-center text-ink hover:text-gold transition-colors"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            {/* Bag Button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.cart.title}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1.5 px-1.5 text-ink hover:text-gold transition-colors"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <motion.span
                key={totalCount}
                initial={{ scale: 0.75 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="inline-flex h-4 min-w-[16px] items-center justify-center bg-ink px-1 text-[10px] font-medium text-canvas"
              >
                {totalCount}
              </motion.span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="start" className="w-[86vw] max-w-[340px]">
          <SheetHeader>
            <SheetTitle className="tracking-[0.12em]">{brandName}</SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col justify-between p-6">
            <nav className="flex flex-col divide-y divide-border border-y border-border">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-4 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-4 text-xs font-medium uppercase tracking-[0.14em] text-gold"
              >
                {t.nav.admin} ↗
              </Link>
            </nav>

            <div className="space-y-4 pt-6">
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  {locale === "ar" ? "العملة" : "Currency"}
                </p>
                <div className="grid grid-cols-3 border border-border">
                  {CURRENCIES.map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={cn(
                        "py-2.5 text-[11px] font-medium tracking-[0.1em]",
                        currency === cur
                          ? "bg-ink text-canvas"
                          : "bg-canvas text-ink-muted"
                      )}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "ar" : "en")}
                className="w-full border border-ink py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink"
              >
                {locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
