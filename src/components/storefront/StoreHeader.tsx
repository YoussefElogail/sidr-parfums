"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown, Menu, Search, ShoppingBag, Sparkles } from "lucide-react";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { CategoryDTO, CurrencyCode } from "@/types/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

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
  const [categories, setCategories] = React.useState<CategoryDTO[]>([]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && Array.isArray(j.data)) setCategories(j.data);
      })
      .catch(() => {});
  }, [pathname]);

  const t = dictionary[locale];
  const totalCount = mounted
    ? cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;
  const logoSrc = settings.logoUrl || "/images/sidr-logo.svg";

  const enabledCurrencies: CurrencyCode[] =
    settings.siteConfig?.enabledCurrencies?.length
      ? settings.siteConfig.enabledCurrencies
      : ["EGP", "SAR", "AED"];
  const enabledLocales =
    settings.siteConfig?.enabledLocales?.length
      ? settings.siteConfig.enabledLocales
      : (["ar", "en"] as const);

  const showCurrencySwitcher = enabledCurrencies.length > 1;
  const showLocaleToggle = enabledLocales.length > 1;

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

  const shopItems = [
    { href: "/shop", label: t.nav.allScents },
    { href: "/shop?audience=MEN", label: t.nav.men },
    { href: "/shop?audience=WOMEN", label: t.nav.women },
    { href: "/shop?audience=UNISEX", label: t.nav.unisex },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/98 shadow-[0_1px_0_rgba(20,20,20,0.06)] backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="w-full border-b border-border bg-ink px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-canvas">
        {announcement}
      </div>

      {/* Main Header Row */}
      <div className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-1 px-2 sm:px-8">
          {/* Start: Mobile Menu + Desktop Currency/Locale */}
          <div className="flex items-center gap-1.5 sm:gap-3 lg:min-w-[220px]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.openMenu}
              className="flex h-11 min-w-[44px] items-center justify-center text-ink transition-colors hover:text-gold lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            {showCurrencySwitcher && (
              <div className="hidden items-center border border-border lg:flex">
                {enabledCurrencies.map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={cn(
                      "px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] transition-colors",
                      currency === cur
                        ? "bg-ink text-canvas"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            )}

            {showLocaleToggle && (
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "ar" : "en")}
                className="hidden h-9 shrink-0 items-center px-2 text-[11px] font-medium tracking-[0.06em] text-ink whitespace-nowrap transition-colors hover:text-gold lg:flex"
              >
                {locale === "en" ? "EN | عربي" : "عربي | EN"}
              </button>
            )}
          </div>

          {/* Center: Logo + Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 whitespace-nowrap group"
          >
            <img
              src={logoSrc}
              alt={brandName}
              className="h-8 w-8 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9"
            />
            <span className="font-editorial text-base font-normal tracking-[0.06em] text-ink sm:text-2xl sm:tracking-[0.14em]">
              {brandName}
            </span>
          </Link>

          {/* End: Mobile Locale + Search + Cart */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-3 lg:min-w-[220px]">
            {showLocaleToggle && (
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "ar" : "en")}
                className="flex h-11 shrink-0 items-center px-1.5 text-[10px] font-medium tracking-[0.06em] text-ink whitespace-nowrap transition-colors hover:text-gold lg:hidden"
              >
                {locale === "en" ? "EN | عربي" : "عربي | EN"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchTitle}
              className="flex h-11 min-w-[44px] items-center justify-center text-ink transition-colors hover:text-gold"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.cart.title}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1.5 px-1.5 text-ink transition-colors hover:text-gold"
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

      {/* Desktop Tier-2 Navigation Bar */}
      <nav className="hidden border-b border-border bg-canvas/95 lg:block">
        <div className="mx-auto flex h-11 max-w-[1440px] items-center justify-center gap-8 px-8">
          {/* 1. Shop Dropdown (All / Men / Women / Unisex) */}
          <DropdownMenu dir={locale === "ar" ? "rtl" : "ltr"}>
            <DropdownMenuTrigger
              className={cn(
                "inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] outline-none transition-colors hover:text-gold",
                pathname === "/shop" ? "text-ink" : "text-ink-muted"
              )}
            >
              {t.nav.shop}
              <ChevronDown className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {shopItems.map((item, idx) => (
                <React.Fragment key={item.href}>
                  <DropdownMenuItem asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </DropdownMenuItem>
                  {idx === 0 && <DropdownMenuSeparator />}
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 2. Offers */}
          <Link
            href="/shop?offers=true"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] text-gold transition-colors hover:text-ink"
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.6} />
            {t.nav.offers}
          </Link>

          {/* 3. Scent Families Dropdown */}
          <DropdownMenu dir={locale === "ar" ? "rtl" : "ltr"}>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] text-ink-muted outline-none transition-colors hover:text-gold">
              {t.nav.scentFamilies}
              <ChevronDown className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {categories.map((cat) => (
                <DropdownMenuItem key={cat.id} asChild>
                  <Link href={`/shop?category=${cat.slug}`}>
                    {locale === "ar" ? cat.nameAr : cat.nameEn}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 4. Our Story */}
          <Link
            href="/story"
            className={cn(
              "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:text-gold",
              pathname === "/story"
                ? "text-ink underline decoration-gold underline-offset-8"
                : "text-ink-muted"
            )}
          >
            {t.nav.ourStory}
          </Link>

          {/* 5. Contact Us */}
          <Link
            href="/contact"
            className={cn(
              "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:text-gold",
              pathname === "/contact"
                ? "text-ink underline decoration-gold underline-offset-8"
                : "text-ink-muted"
            )}
          >
            {t.nav.contactUs}
          </Link>

          {/* 6. Track Order */}
          <Link
            href="/track"
            className={cn(
              "whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:text-gold",
              pathname === "/track"
                ? "text-ink underline decoration-gold underline-offset-8"
                : "text-ink-muted"
            )}
          >
            {t.nav.trackOrder}
          </Link>
        </div>
      </nav>

      {/* Mobile Navigation Sheet */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="start" className="w-[86vw] max-w-[340px]">
          <SheetHeader>
            <div className="flex items-center gap-2.5">
              <img
                src={logoSrc}
                alt={brandName}
                className="h-7 w-7 object-contain"
              />
              <SheetTitle className="tracking-[0.08em]">{brandName}</SheetTitle>
            </div>
          </SheetHeader>

          <div className="flex flex-1 flex-col justify-between overflow-y-auto p-6">
            <div className="space-y-6">
              <div>
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                  {t.nav.shop}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {shopItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="border border-border px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-ink hover:border-gold hover:text-gold"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                  {t.nav.scentFamilies}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="border border-border bg-surface px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] text-ink hover:border-gold"
                    >
                      {locale === "ar" ? cat.nameAr : cat.nameEn}
                    </Link>
                  ))}
                </div>
              </div>

              <nav className="flex flex-col divide-y divide-border border-y border-border">
                <Link
                  href="/shop?offers=true"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-gold"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.nav.offers}
                </Link>
                <Link
                  href="/story"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:text-gold"
                >
                  {t.nav.ourStory}
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:text-gold"
                >
                  {t.nav.contactUs}
                </Link>
                <Link
                  href="/track"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:text-gold"
                >
                  {t.nav.trackOrder}
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-gold"
                >
                  {t.nav.admin} ↗
                </Link>
              </nav>
            </div>

            <div className="space-y-4 pt-6">
              {showCurrencySwitcher && (
                <div>
                  <p className="mb-2 text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    {t.nav.currencyLabel}
                  </p>
                  <div
                    className="grid border border-border"
                    style={{
                      gridTemplateColumns: `repeat(${enabledCurrencies.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {enabledCurrencies.map((cur) => (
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
              )}

              {showLocaleToggle && (
                <button
                  type="button"
                  onClick={() => setLocale(locale === "en" ? "ar" : "en")}
                  className="w-full border border-ink py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink"
                >
                  {locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
                </button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
