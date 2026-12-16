"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  CheckCircle2,
  FlaskConical,
  Quote,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { CategoryDTO, ProductDTO, TestimonialDTO } from "@/types/store";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import {
  LUXURY_EASE,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/motion";
import { ProductCard } from "./ProductCard";
import { StoreShell } from "./StoreShell";

export function HomeView({
  initialProducts,
  bestSellers: bestSellersProp,
  initialTestimonials = [],
}: {
  initialProducts: ProductDTO[];
  bestSellers?: ProductDTO[];
  initialCategories?: CategoryDTO[];
  initialTestimonials?: TestimonialDTO[];
}) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const addToCart = useStoreUI((s) => s.addToCart);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);

  const t = dictionary[locale];
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const bestSellers =
    bestSellersProp && bestSellersProp.length > 0
      ? bestSellersProp.slice(0, 4)
      : initialProducts.filter((p) => p.isFeatured).slice(0, 4);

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
      {/* 1. 3-Slide Editorial Hero Carousel (White arrows turning Gold on hover) */}
      <section className="relative overflow-hidden border-b border-border bg-ink">
        <Carousel
          direction={locale === "ar" ? "rtl" : "ltr"}
          loop
          autoplay
          autoplayDelay={5500}
          showArrows
          arrowVariant="hero"
          showDots
          dotsClassName="absolute inset-x-0 bottom-5 z-20"
        >
          {t.hero.slides.map((slide, idx) => (
            <CarouselItem key={slide.image} className="basis-full">
              <div className="relative mx-auto min-h-[520px] max-w-[1440px] lg:min-h-[620px]">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="absolute inset-0 h-full w-full object-cover object-center sm:object-right rtl:-scale-x-100"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/65 to-[#141414]/20 rtl:bg-gradient-to-l" />

                <div className="relative z-10 flex min-h-[520px] items-center px-6 py-16 sm:px-14 lg:min-h-[620px]">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      delay: idx === 0 ? 0.08 : 0,
                      ease: LUXURY_EASE,
                    }}
                    className="max-w-xl"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E2C48A]">
                      {slide.eyebrow}
                    </p>
                    <h1 className="mt-4 font-editorial text-4xl font-normal leading-[1.08] tracking-tight text-[#FAF8F5] sm:text-6xl">
                      {slide.title}
                    </h1>
                    <p className="mt-5 max-w-md text-sm leading-relaxed text-[#E5DFD7] sm:text-base">
                      {slide.subtitle}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Button asChild variant="gold" size="lg">
                        <Link href={slide.ctaHref}>{slide.cta}</Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="border-[#FAF8F5]/60 bg-[#141414]/40 text-[#FAF8F5] backdrop-blur-sm hover:bg-[#FAF8F5] hover:text-[#141414]"
                      >
                        <Link href={slide.secondaryHref}>
                          {slide.secondaryCta}
                        </Link>
                      </Button>
                    </div>
                  </motion.div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </Carousel>
      </section>

      {/* 2. Minimalist Trust Bar */}
      <section className="border-b border-border bg-canvas">
        <StaggerGrid className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-border md:grid-cols-4 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
          {t.trust.map((item, idx) => {
            const Icon = trustIcons[idx] ?? Award;
            return (
              <StaggerItem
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
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* 3. Automatic Best Sellers */}
      <section className="mx-auto max-w-[1440px] overflow-x-clip px-4 py-16 sm:px-8 sm:py-20">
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
            href="/shop?sort=best-sellers"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:text-gold"
          >
            {t.home.viewAll}
            <ArrowIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </RevealSection>

        <Carousel
          direction={locale === "ar" ? "rtl" : "ltr"}
          showArrows
          className="-mx-2.5"
        >
          {bestSellers.map((product) => (
            <CarouselItem
              key={product.id}
              className="basis-[84%] px-2.5 sm:basis-1/2 lg:basis-1/4"
            >
              <ProductCard product={product} />
            </CarouselItem>
          ))}
        </Carousel>
      </section>

      {/* 4. Shop by Category: Men / Women / Unisex (Replaces Scent Family Section) */}
      <section className="border-y border-border bg-surface/50 py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <RevealSection className="mb-10">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              {t.home.audienceEyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {t.home.audienceTitle}
            </h2>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.home.audienceCards.map((card) => (
              <StaggerItem key={card.audience}>
                <Link
                  href={card.href}
                  className="group relative block aspect-[4/5] overflow-hidden border border-border bg-ink"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/92 via-[#141414]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#E2C48A]">
                        {card.subtitle}
                      </p>
                      <h3 className="mt-1 font-editorial text-2xl font-medium text-[#FAF8F5] sm:text-3xl">
                        {card.title}
                      </h3>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#FAF8F5]/50 bg-[#141414]/70 text-[#FAF8F5] backdrop-blur-sm transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-white">
                      <ArrowIcon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. Client Testimonials Autoplay Slider ("آراء عملاؤنا") */}
      {initialTestimonials.length > 0 && (
        <section className="border-b border-border bg-canvas py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] overflow-x-clip px-4 sm:px-8">
            <RevealSection className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                  {t.home.testimonialsEyebrow}
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
                  {t.home.testimonialsTitle}
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
                {t.home.testimonialsSubtitle}
              </p>
            </RevealSection>

            <Carousel
              direction={locale === "ar" ? "rtl" : "ltr"}
              loop
              autoplay
              autoplayDelay={4200}
              showArrows
              arrowVariant="hero"
              className="-mx-2.5"
            >
              {initialTestimonials.map((item) => {
                const text =
                  locale === "ar"
                    ? item.commentAr
                    : item.commentEn || item.commentAr;
                const initials = item.name.trim().slice(0, 1).toUpperCase();
                return (
                  <CarouselItem
                    key={item.id}
                    className="basis-[88%] px-2.5 sm:basis-1/2 lg:basis-1/3"
                  >
                    <motion.article
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.3, ease: LUXURY_EASE }}
                      className="flex h-full flex-col justify-between border border-border bg-surface/60 p-6 transition-colors hover:border-gold/70"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-0.5 text-gold">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={
                                  idx < item.rating
                                    ? "h-3.5 w-3.5 fill-gold text-gold"
                                    : "h-3.5 w-3.5 text-border"
                                }
                              />
                            ))}
                          </div>
                          <Quote className="h-4 w-4 text-gold/50" />
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-ink">
                          “{text}”
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-3 border-t border-border/80 pt-4">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-11 w-11 shrink-0 rounded-full border border-gold/40 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-editorial text-lg font-medium text-gold">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.name}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-gold">
                            <CheckCircle2 className="h-3 w-3" />
                            {t.home.verifiedClient}
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  </CarouselItem>
                );
              })}
            </Carousel>
          </div>
        </section>
      )}

      {/* 6. Our Atelier Split Section */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <RevealSection className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-border bg-surface">
              <img
                src="/images/atelier-craft.jpg"
                alt={t.home.atelierTitle}
                className="h-full w-full object-cover transition-transform duration-700 ease-luxury hover:scale-[1.03]"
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
