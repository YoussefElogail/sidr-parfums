"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  FlaskConical,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { CategoryDTO, ProductDTO } from "@/types/store";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import { RevealSection } from "@/components/ui/motion";
import { ProductCard } from "./ProductCard";
import { StoreShell } from "./StoreShell";

export function HomeView({
  initialProducts,
  initialCategories,
}: {
  initialProducts: ProductDTO[];
  initialCategories: CategoryDTO[];
}) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const addToCart = useStoreUI((s) => s.addToCart);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);

  const t = dictionary[locale];
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const bestSellers = initialProducts.filter((p) => p.isFeatured).slice(0, 4);
  const discoveryProduct = initialProducts.find(
    (p) => p.slug === "atelier-discovery-set"
  );
  const discoveryVariant = discoveryProduct?.variants[0];

  const trustIcons = [Banknote, Truck, FlaskConical, Award];

  const handleAddDiscovery = () => {
    if (!discoveryProduct || !discoveryVariant) return;
    addToCart({
      productId: discoveryProduct.id,
      variantId: discoveryVariant.id,
      slug: discoveryProduct.slug,
      nameAr: discoveryProduct.nameAr,
      nameEn: discoveryProduct.nameEn,
      variantLabel: discoveryVariant.label,
      concentration: discoveryProduct.concentration,
      unitPriceEgp: discoveryVariant.price,
      image: discoveryProduct.images[0],
    });
    toast.success(
      `${locale === "ar" ? discoveryProduct.nameAr : discoveryProduct.nameEn} — ${t.home.addedToBag}`
    );
    setCartOpen(true);
  };

  return (
    <StoreShell>
      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="relative mx-auto min-h-[540px] max-w-[1440px] lg:min-h-[640px]">
          <img
            src="/images/hero.jpg"
            alt={t.hero.title}
            className="absolute inset-0 h-full w-full object-cover object-center rtl:-scale-x-100"
          />
          {/* Subtle scrim ensuring high contrast without hiding the bottle */}
          <div className="absolute inset-0 bg-gradient-to-r from-canvas/95 via-canvas/75 to-transparent rtl:bg-gradient-to-l" />

          <div className="relative z-10 flex min-h-[540px] items-center px-6 py-16 sm:px-12 lg:min-h-[640px]">
            <RevealSection className="max-w-xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold">
                {t.hero.eyebrow}
              </p>
              <h1 className="mt-4 font-editorial text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-6xl">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
                {t.hero.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/shop">{t.hero.cta}</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/shop?category=discovery-sets">
                    {t.hero.secondaryCta}
                  </Link>
                </Button>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* 2. Minimalist Trust Bar */}
      <section className="border-b border-border bg-canvas">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-border md:grid-cols-4 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
          {t.trust.map((item, idx) => {
            const Icon = trustIcons[idx] ?? Award;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 px-5 py-5 sm:px-8"
              >
                <Icon
                  className="h-5 w-5 shrink-0 text-gold"
                  strokeWidth={1.35}
                />
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Best Sellers (4-column desktop grid + Embla Carousel on mobile) */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <RevealSection className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              {t.home.bestSellersEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {t.home.bestSellersTitle}
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink hover:text-gold transition-colors"
          >
            {t.home.viewAll}
            <ArrowIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </RevealSection>

        {/* Mobile Embla Carousel */}
        <div className="lg:hidden">
          <Carousel direction={locale === "ar" ? "rtl" : "ltr"} showArrows>
            {bestSellers.map((product) => (
              <CarouselItem
                key={product.id}
                className="basis-[82%] pe-4 sm:basis-[48%]"
              >
                <ProductCard product={product} />
              </CarouselItem>
            ))}
          </Carousel>
        </div>

        {/* Desktop 4-col Grid */}
        <div className="hidden grid-cols-4 gap-6 lg:grid">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Shop by Scent Family */}
      <section className="border-y border-border bg-surface/50 py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <RevealSection className="mb-10">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              {t.home.familiesEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {t.home.familiesTitle}
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {initialCategories.map((cat) => {
              const title = locale === "ar" ? cat.nameAr : cat.nameEn;
              const desc =
                locale === "ar" ? cat.descriptionAr : cat.descriptionEn;
              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="group relative block aspect-[16/10] overflow-hidden border border-border bg-surface"
                >
                  <img
                    src={cat.imageUrl || "/images/categories/oud-oriental.jpg"}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-canvas/95 via-canvas/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                        {desc}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-medium text-ink sm:text-3xl">
                        {title}
                      </h3>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center border border-ink bg-canvas text-ink transition-colors group-hover:bg-ink group-hover:text-canvas">
                      <ArrowIcon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our Atelier Split Section */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <RevealSection className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-border bg-surface">
              <img
                src="/images/atelier.jpg"
                alt={t.home.atelierTitle}
                className="h-full w-full object-cover"
              />
            </div>
          </RevealSection>

          <RevealSection delay={0.1} className="lg:col-span-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              {t.home.atelierEyebrow}
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-normal leading-tight text-ink sm:text-5xl">
              {t.home.atelierTitle}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-muted">
              {t.home.atelierBody1}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {t.home.atelierBody2}
            </p>
            <Button asChild variant="outline" size="lg" className="mt-8">
              <Link href="/story">{t.home.atelierCta}</Link>
            </Button>
          </RevealSection>
        </div>
      </section>

      {/* 6. Discovery Experience Banner */}
      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-8">
        <RevealSection className="flex flex-col items-start justify-between gap-6 border border-border bg-surface p-8 sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              {t.home.discoveryEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-normal text-ink sm:text-4xl">
              {t.home.discoveryTitle}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
              {t.home.discoveryBody}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-5">
            {discoveryVariant && (
              <span className="font-editorial text-2xl text-ink">
                {formatCurrency(
                  discoveryVariant.price,
                  currency,
                  settings.currencyRates,
                  locale
                )}
              </span>
            )}
            <Button size="lg" onClick={handleAddDiscovery}>
              {t.home.discoveryCta}
            </Button>
          </div>
        </RevealSection>
      </section>
    </StoreShell>
  );
}
