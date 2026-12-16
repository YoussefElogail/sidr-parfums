"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  Banknote,
  Flower2,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  getVariantDiscountPercent,
  localizeConcentration,
  localizeVariantLabel,
} from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { ProductDTO } from "@/types/store";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  GoldProgressBar,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/motion";
import { ProductCard } from "./ProductCard";
import { StoreShell } from "./StoreShell";

export function ProductDetailsView({
  product,
  related,
}: {
  product: ProductDTO;
  related: ProductDTO[];
}) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const addToCart = useStoreUI((s) => s.addToCart);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);

  const t = dictionary[locale];
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    product.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = React.useState(1);
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi | null>(null);
  const [activeSlide, setActiveSlide] = React.useState(0);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const defaultThreshold =
    settings.siteConfig?.defaultLowStockThreshold ?? 5;
  const activeThreshold =
    activeVariant?.lowStockThreshold ?? defaultThreshold;

  const discountPct = activeVariant
    ? getVariantDiscountPercent(
        activeVariant.price,
        activeVariant.compareAtPrice
      )
    : null;

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const description =
    locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const categoryName =
    locale === "ar" ? product.categoryNameAr : product.categoryNameEn;

  const images =
    product.images.length > 0
      ? product.images
      : ["/images/products/royal-oud-1.jpg"];

  React.useEffect(() => {
    if (!carouselApi) return;
    const onSelect = () => setActiveSlide(carouselApi.selectedScrollSnap());
    carouselApi.on("select", onSelect);
    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  const topNotes =
    (locale === "ar"
      ? product.attributes.topNotesAr
      : product.attributes.topNotesEn) ?? [];
  const heartNotes =
    (locale === "ar"
      ? product.attributes.heartNotesAr
      : product.attributes.heartNotesEn) ?? [];
  const baseNotes =
    (locale === "ar"
      ? product.attributes.baseNotesAr
      : product.attributes.baseNotesEn) ?? [];

  const longevityHours = product.attributes.longevityHours ?? 10;
  const longevityLabel =
    locale === "ar"
      ? product.attributes.longevityLabelAr ?? "١٠–١٢ ساعة"
      : product.attributes.longevityLabelEn ?? "10–12 Hours — Long Lasting";
  const sillageScore = product.attributes.sillageScore ?? 85;
  const sillageLabel =
    locale === "ar"
      ? product.attributes.sillageLabelAr ?? "فوحان قوي"
      : product.attributes.sillageLabelEn ?? "Strong Projection";

  const handleAddToBag = () => {
    if (!activeVariant || activeVariant.stockQty <= 0) return;
    addToCart(
      {
        productId: product.id,
        variantId: activeVariant.id,
        slug: product.slug,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        variantLabel: activeVariant.label,
        concentration: product.concentration,
        unitPriceEgp: activeVariant.price,
        image: images[0],
      },
      quantity
    );
    toast.success(
      `${name} (${localizeVariantLabel(activeVariant.label, locale)}) — ${t.home.addedToBag}`
    );
    setCartOpen(true);
  };

  const waClean = settings.whatsappNumber.replace(/\D/g, "");
  const waQuickOrderUrl = `https://wa.me/${waClean}?text=${encodeURIComponent(
    locale === "ar"
      ? `مرحباً ${settings.brandNameAr} ✦ أرغب في طلب عطر ${product.nameAr} (${activeVariant?.label ?? ""}) × ${quantity}`
      : `Hello ${settings.brandNameEn} ✦ I'd like to order ${product.nameEn} (${activeVariant?.label ?? ""}) × ${quantity}`
  )}`;

  return (
    <StoreShell>
      <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-8 sm:py-12 lg:pb-12">
        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
          <Link href="/" className="hover:text-ink">
            {t.shop.breadcrumbHome}
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-ink">
            {t.shop.breadcrumbShop}
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <Link
                href={`/shop?category=${product.categorySlug ?? ""}`}
                className="hover:text-ink"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-ink">{name}</span>
        </nav>

        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Embla Carousel Gallery */}
          <div className="lg:col-span-7">
            <div className="border border-border bg-surface">
              <Carousel
                direction={locale === "ar" ? "rtl" : "ltr"}
                onApiReady={setCarouselApi}
                showArrows={images.length > 1}
              >
                {images.map((src, idx) => (
                  <CarouselItem key={`${src}-${idx}`} className="basis-full">
                    <div className="aspect-square w-full overflow-hidden bg-surface">
                      <img
                        src={src}
                        alt={`${name} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </Carousel>
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-thumb-${idx}`}
                    type="button"
                    onClick={() => carouselApi?.scrollTo(idx)}
                    className={cn(
                      "aspect-square overflow-hidden border bg-surface transition-all",
                      activeSlide === idx
                        ? "border-ink ring-1 ring-ink"
                        : "border-border opacity-70 hover:opacity-100"
                    )}
                  >
                    <img
                      src={src}
                      alt={`${name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase Box */}
          <div className="lg:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
              {localizeConcentration(product.concentration, locale)} •{" "}
              {t.shop.audiences[product.audience]}
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {name}
            </h1>

            {/* Rating + Sales Count */}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <div className="flex items-center gap-0.5 text-gold">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-gold" />
                ))}
              </div>
              <span>
                {product.attributes.rating ?? 4.9} •{" "}
                {product.attributes.reviewCount ?? 120} {t.pdp.reviews}
              </span>
              {product.soldCount !== undefined && product.soldCount > 0 && (
                <Badge variant="gold">
                  {t.pdp.soldBadge.replace("{count}", String(product.soldCount))}
                </Badge>
              )}
            </div>

            {/* Price + Compare-At + Free Sample */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {activeVariant && (
                <span className="font-editorial text-3xl text-ink">
                  {formatCurrency(
                    activeVariant.price,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </span>
              )}
              {activeVariant?.compareAtPrice &&
                activeVariant.compareAtPrice > activeVariant.price && (
                  <span className="text-base text-ink-muted line-through">
                    {formatCurrency(
                      activeVariant.compareAtPrice,
                      currency,
                      settings.currencyRates,
                      locale
                    )}
                  </span>
                )}
              {discountPct !== null && (
                <Badge variant="dark">
                  {t.pdp.saveBadge.replace("{pct}", String(discountPct))}
                </Badge>
              )}
              <Badge variant="muted">{t.pdp.freeSample}</Badge>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>

            {/* Volume Selector */}
            <div className="mt-7">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink">
                  {t.pdp.selectVolume}
                </span>
                {activeVariant && (
                  <span className="text-[10px] uppercase tracking-[0.12em] text-gold">
                    {activeVariant.stockQty <= 0
                      ? t.pdp.outOfStock
                      : activeVariant.stockQty <= activeThreshold
                      ? t.pdp.lowStock.replace(
                          "{count}",
                          String(activeVariant.stockQty)
                        )
                      : t.pdp.inStock}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        "min-h-[56px] border p-3 text-start transition-colors",
                        selected
                          ? "border-ink bg-surface"
                          : "border-border bg-canvas hover:border-ink/50"
                      )}
                    >
                      <p className="text-xs font-medium text-ink">
                        {localizeVariantLabel(variant.label, locale)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        {formatCurrency(
                          variant.price,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Bag + WhatsApp */}
            <div className="mt-7 space-y-3">
              <div className="flex gap-3">
                <div className="inline-flex h-12 items-center border border-border bg-canvas">
                  <button
                    type="button"
                    aria-label={t.pdp.decreaseQty}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-12 w-11 items-center justify-center text-ink-muted transition-colors hover:text-ink"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-medium text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={t.pdp.increaseQty}
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="flex h-12 w-11 items-center justify-center text-ink-muted transition-colors hover:text-ink"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={handleAddToBag}
                  disabled={!activeVariant || activeVariant.stockQty <= 0}
                  className="flex-1"
                >
                  {activeVariant && activeVariant.stockQty <= 0
                    ? t.pdp.outOfStock
                    : t.pdp.addToBag}
                </Button>
              </div>

              <Button asChild variant="outline" size="lg" className="w-full">
                <a href={waQuickOrderUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  {t.pdp.orderWhatsapp}
                </a>
              </Button>
            </div>

            {/* Compact Trust Strip */}
            <div className="mt-7 grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center rtl:divide-x-reverse">
              <div className="px-2">
                <Banknote
                  className="mx-auto h-4 w-4 text-ink-muted"
                  strokeWidth={1.4}
                />
                <p className="mt-1.5 text-[10px] text-ink-muted">
                  {t.trust[0].title}
                </p>
              </div>
              <div className="px-2">
                <Truck
                  className="mx-auto h-4 w-4 text-ink-muted"
                  strokeWidth={1.4}
                />
                <p className="mt-1.5 text-[10px] text-ink-muted">
                  {t.trust[1].title}
                </p>
              </div>
              <div className="px-2">
                <Award
                  className="mx-auto h-4 w-4 text-ink-muted"
                  strokeWidth={1.4}
                />
                <p className="mt-1.5 text-[10px] text-ink-muted">
                  {t.trust[3].title}
                </p>
              </div>
            </div>

            {/* Shadcn Craft & Shipping Accordion */}
            <Accordion type="single" collapsible className="mt-2">
              {t.pdp.accordion.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>{item.title}</AccordionTrigger>
                  <AccordionContent>{item.body}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* Fragrance Pyramid */}
        <section
          id="fragrance-pyramid"
          className="mt-20 border-t border-border pt-14"
        >
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                {t.pdp.pyramidEyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
                {t.pdp.pyramidTitle}
              </h2>
            </div>
            <p className="max-w-sm text-xs text-ink-muted">
              {t.pdp.pyramidNote}
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 divide-y divide-border border border-border bg-surface/60 md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
            {[
              { title: t.pdp.topNotes, notes: topNotes, Icon: Sparkles },
              { title: t.pdp.heartNotes, notes: heartNotes, Icon: Flower2 },
              { title: t.pdp.baseNotes, notes: baseNotes, Icon: Leaf },
            ].map(({ title, notes, Icon }) => (
              <StaggerItem key={title} className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                    {title}
                  </span>
                  <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                </div>
                <p className="mt-3 font-editorial text-2xl text-ink">
                  {notes.join(" & ")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {notes.map((n) => (
                    <Badge key={n} variant="default">
                      {n}
                    </Badge>
                  ))}
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          {/* Performance Meters */}
          <div className="mt-6 grid grid-cols-1 gap-6 border border-border bg-canvas p-6 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="font-medium uppercase tracking-[0.14em] text-ink">
                  {t.pdp.longevity}
                </span>
                <span className="text-ink-muted">{longevityLabel}</span>
              </div>
              <GoldProgressBar
                percent={Math.min(100, (longevityHours / 12) * 100)}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="font-medium uppercase tracking-[0.14em] text-ink">
                  {t.pdp.sillage}
                </span>
                <span className="text-ink-muted">{sillageLabel}</span>
              </div>
              <GoldProgressBar percent={sillageScore} />
            </div>
          </div>
        </section>

        {/* Related Fragrances */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-border pt-14">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                  {t.pdp.relatedEyebrow}
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
                  {t.pdp.relatedTitle}
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink hover:text-gold"
              >
                {t.home.viewAll}
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Add-to-Bag Bar */}
      {activeVariant && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-canvas/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-[600px] items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {localizeVariantLabel(activeVariant.label, locale)}
              </p>
              <p className="font-editorial text-xl leading-none text-ink">
                {formatCurrency(
                  activeVariant.price,
                  currency,
                  settings.currencyRates,
                  locale
                )}
              </p>
            </div>
            <Button
              type="button"
              size="lg"
              onClick={handleAddToBag}
              disabled={activeVariant.stockQty <= 0}
              className="max-w-[230px] flex-1"
            >
              {activeVariant.stockQty <= 0
                ? t.pdp.outOfStock
                : t.pdp.addToBag}
            </Button>
          </div>
        </div>
      )}
    </StoreShell>
  );
}
