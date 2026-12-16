"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Banknote,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  Flower2,
  Gift,
  Heart,
  Leaf,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Share2,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Truck,
  Zap,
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
import {
  createPublicReviewFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { useStoreUI } from "@/store/use-store-ui";
import type {
  ProductDTO,
  ProductReviewDTO,
  SeasonType,
  TimeOfDayType,
} from "@/types/store";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GoldProgressBar,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/motion";
import { ProductCard } from "./ProductCard";
import { StoreShell } from "./StoreShell";

const ALL_SEASONS: SeasonType[] = ["SPRING", "SUMMER", "AUTUMN", "WINTER"];
const ALL_TIMES: TimeOfDayType[] = ["DAY", "NIGHT"];

export function ProductDetailsView({
  product,
  related,
  initialReviews = [],
}: {
  product: ProductDTO;
  related: ProductDTO[];
  initialReviews?: ProductReviewDTO[];
}) {
  const router = useRouter();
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
  const [copiedLink, setCopiedLink] = React.useState(false);

  // Visitor review submission state
  const [revName, setRevName] = React.useState("");
  const [revRating, setRevRating] = React.useState(5);
  const [revComment, setRevComment] = React.useState("");
  const [revErrors, setRevErrors] = React.useState<{
    customerName?: string;
    rating?: string;
    comment?: string;
  }>({});
  const [submittingRev, setSubmittingRev] = React.useState(false);
  const [submittedRevDone, setSubmittedRevDone] = React.useState(false);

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
  const subtitle = locale === "ar" ? product.subtitleAr : product.subtitleEn;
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

  const accords =
    (locale === "ar"
      ? product.attributes.accordsAr
      : product.attributes.accordsEn) ?? [];
  const storyTagline =
    locale === "ar"
      ? product.attributes.taglineAr
      : product.attributes.taglineEn;
  const inspiredBy = product.attributes.inspiredBy;
  const seasons = product.attributes.seasons ?? [];
  const timeOfDay = product.attributes.timeOfDay ?? [];
  const occasions =
    (locale === "ar"
      ? product.attributes.occasionsAr
      : product.attributes.occasionsEn) ?? [];
  const moods =
    (locale === "ar"
      ? product.attributes.moodAr
      : product.attributes.moodEn) ?? [];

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

  const reviewCount =
    initialReviews.length > 0
      ? initialReviews.length
      : product.attributes.reviewCount ?? 0;
  const avgRating =
    initialReviews.length > 0
      ? Math.round(
          (initialReviews.reduce((sum, r) => sum + r.rating, 0) /
            initialReviews.length) *
            10
        ) / 10
      : product.attributes.rating ?? 4.9;

  const buy2Get1Offer = settings.siteConfig?.buy2Get1Offer;
  const showBuy2Get1Card = Boolean(buy2Get1Offer?.enabled);

  const buildCartPayload = () => {
    if (!activeVariant) return null;
    return {
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      variantLabel: activeVariant.label,
      concentration: product.concentration,
      unitPriceEgp: activeVariant.price,
      image: images[0],
    };
  };

  const handleAddToBag = () => {
    const payload = buildCartPayload();
    if (!payload || !activeVariant || activeVariant.stockQty <= 0) return;
    addToCart(payload, quantity);
    toast.success(
      `${name} (${localizeVariantLabel(activeVariant.label, locale)}) — ${t.home.addedToBag}`
    );
    setCartOpen(true);
  };

  const handleBuyNow = () => {
    const payload = buildCartPayload();
    if (!payload || !activeVariant || activeVariant.stockQty <= 0) return;
    addToCart(payload, quantity);
    setCartOpen(false);
    router.push("/checkout");
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success(t.pdp.linkCopied);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.success(t.pdp.linkCopied);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createPublicReviewFormSchema(locale).safeParse({
      customerName: revName,
      rating: revRating,
      comment: revComment,
    });
    if (!parsed.success) {
      setRevErrors(formatZodFieldErrors(parsed.error));
      return;
    }
    setRevErrors({});
    setSubmittingRev(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastErrorGeneric);
        return;
      }
      setSubmittedRevDone(true);
      setRevName("");
      setRevRating(5);
      setRevComment("");
      toast.success(t.pdp.reviewSubmittedPending);
    } catch {
      toast.error(t.admin.toastErrorGeneric);
    } finally {
      setSubmittingRev(false);
    }
  };

  const waClean = settings.whatsappNumber.replace(/\D/g, "");
  const waQuickOrderUrl = `https://wa.me/${waClean}?text=${encodeURIComponent(
    locale === "ar"
      ? `مرحباً ${settings.brandNameAr} ✦ أرغب في طلب عطر ${product.nameAr} (${activeVariant?.label ?? ""}) × ${quantity}`
      : `Hello ${settings.brandNameEn} ✦ I'd like to order ${product.nameEn} (${activeVariant?.label ?? ""}) × ${quantity}`
  )}`;

  const seasonIcons: Record<SeasonType, React.ElementType> = {
    SPRING: Flower2,
    SUMMER: Sun,
    AUTUMN: Leaf,
    WINTER: Snowflake,
  };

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
          <div className="lg:col-span-6">
            <div className="relative border border-border bg-surface">
              {discountPct !== null && (
                <span className="absolute start-3 top-3 z-10 bg-danger px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                  {t.pdp.saveBadge.replace("{pct}", String(discountPct))}
                </span>
              )}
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
              <div className="mt-3 grid grid-cols-5 gap-2.5">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-thumb-${idx}`}
                    type="button"
                    onClick={() => carouselApi?.scrollTo(idx)}
                    className={cn(
                      "aspect-square overflow-hidden border bg-surface transition-colors",
                      activeSlide === idx
                        ? "border-ink"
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

          {/* Right: Perfamix-Inspired Purchase Box */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
                {localizeConcentration(product.concentration, locale)} •{" "}
                {t.shop.audiences[product.audience]}
              </p>
              {inspiredBy && (
                <Badge variant="outline" className="text-[10px]">
                  {t.pdp.inspiredByLabel}: {inspiredBy}
                </Badge>
              )}
            </div>

            <h1 className="mt-2.5 font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {name}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-xs font-medium text-gold">{subtitle}</p>
            )}

            {/* Rating + Sales Count */}
            <a
              href="#customer-reviews"
              className="mt-3 inline-flex flex-wrap items-center gap-3 text-xs text-ink-muted transition-colors hover:text-ink"
            >
              <div className="flex items-center gap-0.5 text-gold">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={cn(
                      "h-3.5 w-3.5",
                      s <= Math.round(avgRating)
                        ? "fill-gold text-gold"
                        : "text-border"
                    )}
                  />
                ))}
              </div>
              <span>
                {avgRating} • {reviewCount} {t.pdp.reviews}
              </span>
              {product.soldCount !== undefined && product.soldCount > 0 && (
                <Badge variant="gold">
                  {t.pdp.soldBadge.replace("{count}", String(product.soldCount))}
                </Badge>
              )}
            </a>

            {/* Price + Compare-At + Free Sample */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-border py-4">
              {activeVariant && (
                <span className="font-editorial text-3xl text-ink sm:text-4xl">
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

            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>

            {/* Volume Selector */}
            <div className="mt-6">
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

            {/* Quantity + Add to Bag + Buy Now (Perfamix-inspired) */}
            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap gap-2.5">
                <div className="inline-flex h-12 items-center border border-border bg-canvas">
                  <button
                    type="button"
                    aria-label={t.pdp.decreaseQty}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-12 w-10 items-center justify-center text-ink-muted transition-colors hover:text-ink"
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
                    className="flex h-12 w-10 items-center justify-center text-ink-muted transition-colors hover:text-ink"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={handleAddToBag}
                  disabled={!activeVariant || activeVariant.stockQty <= 0}
                  className="min-w-[140px] flex-1"
                >
                  {activeVariant && activeVariant.stockQty <= 0
                    ? t.pdp.outOfStock
                    : t.pdp.addToBag}
                </Button>

                <Button
                  type="button"
                  variant="gold"
                  size="lg"
                  onClick={handleBuyNow}
                  disabled={!activeVariant || activeVariant.stockQty <= 0}
                  className="min-w-[130px] flex-1"
                >
                  <Zap className="h-4 w-4" />
                  {t.pdp.buyNow}
                </Button>
              </div>

              <Button asChild variant="outline" size="lg" className="w-full">
                <a href={waQuickOrderUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  {t.pdp.orderWhatsapp}
                </a>
              </Button>
            </div>

            {/* 2 + 1 Gift Promo Box (Admin Toggleable) */}
            {showBuy2Get1Card && buy2Get1Offer && (
              <div className="mt-5 flex items-start gap-3.5 border border-gold/60 bg-gold-soft/35 p-4">
                <div className="flex shrink-0 flex-col items-center justify-center border border-gold bg-ink px-3 py-2 text-white">
                  <Gift className="mb-0.5 h-3.5 w-3.5 text-gold" />
                  <span className="font-mono text-xs font-bold tracking-wider text-gold">
                    2 + 1
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">
                    {locale === "ar"
                      ? buy2Get1Offer.titleAr
                      : buy2Get1Offer.titleEn}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                    {locale === "ar"
                      ? buy2Get1Offer.subtitleAr
                      : buy2Get1Offer.subtitleEn}
                  </p>
                </div>
              </div>
            )}

            {/* Golden Guarantee Banner */}
            <div className="mt-4 flex items-center gap-2.5 border border-border bg-surface/60 px-3.5 py-2.5 text-xs text-ink">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" />
              <span>{t.pdp.goldenGuarantee}</span>
            </div>

            {/* Share Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                <Share2 className="h-3.5 w-3.5 text-gold" />
                {t.pdp.shareLabel}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyShareLink}
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-gold" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedLink ? t.pdp.linkCopied : t.pdp.shareLabel}
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${name} — ${typeof window !== "undefined" ? window.location.href : ""}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-gold" />
                    {t.pdp.shareWhatsapp}
                  </a>
                </Button>
              </div>
            </div>

            {/* Compact Trust Strip */}
            <div className="grid grid-cols-3 divide-x divide-border border-b border-border py-4 text-center rtl:divide-x-reverse">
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

        {/* Perfamix-Inspired "Every Scent Has a Story" Section */}
        <section
          id="fragrance-story"
          className="mt-20 border-t border-border pt-14"
        >
          <RevealSection className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                {t.pdp.storyEyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-5xl">
                {t.pdp.storyTitle}
              </h2>
              {storyTagline && (
                <p className="mt-3 font-editorial text-xl text-gold sm:text-2xl">
                  {storyTagline}
                </p>
              )}
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {description}
              </p>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-ink-muted">
              {t.pdp.storySubtitle}
            </p>
          </RevealSection>

          {/* 01 / CHARACTER — Main Accords */}
          {accords.length > 0 && (
            <div className="mb-8 border border-border bg-surface/40 p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
                    {t.pdp.characterStep}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl text-ink">
                    {t.pdp.accordsTitle}
                  </h3>
                </div>
                <Flame className="h-5 w-5 text-gold" strokeWidth={1.4} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {accords.map((accord, idx) => {
                  const pct = Math.max(48, 96 - idx * 12);
                  return (
                    <div
                      key={accord}
                      className="border border-border bg-canvas p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between text-xs font-medium text-ink">
                        <span>{accord}</span>
                        <span className="text-[10px] text-gold">{pct}%</span>
                      </div>
                      <GoldProgressBar percent={pct} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 02 / COMPOSITION — Olfactory Notes Pyramid */}
          <div className="border border-border bg-surface/60">
            <div className="flex items-center justify-between border-b border-border px-6 py-4 sm:px-8">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
                  {t.pdp.compositionStep}
                </p>
                <h3 className="mt-0.5 font-editorial text-2xl text-ink">
                  {t.pdp.notesTitle}
                </h3>
              </div>
              <Sparkles className="h-5 w-5 text-gold" strokeWidth={1.4} />
            </div>

            <StaggerGrid className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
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
          </div>

          {/* 4 Context Cards: Season / Day-Night / Occasion / Mood */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Best Season */}
            <Card className="bg-canvas p-5">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {t.pdp.bestSeasonTitle}
                </h4>
                <Calendar className="h-4 w-4 text-gold" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ALL_SEASONS.map((seasonKey) => {
                  const active =
                    seasons.length === 0 || seasons.includes(seasonKey);
                  const SeasonIcon = seasonIcons[seasonKey];
                  return (
                    <div
                      key={seasonKey}
                      className={cn(
                        "flex items-center gap-1.5 border px-2.5 py-2 text-[11px]",
                        active
                          ? "border-gold/70 bg-gold-soft/40 font-medium text-ink"
                          : "border-border/60 bg-surface/40 text-ink-muted opacity-55"
                      )}
                    >
                      <SeasonIcon className="h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{t.pdp.seasons[seasonKey]}</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Day vs Night */}
            <Card className="bg-canvas p-5">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {t.pdp.dayOrNightTitle}
                </h4>
                <Moon className="h-4 w-4 text-gold" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ALL_TIMES.map((timeKey) => {
                  const active =
                    timeOfDay.length === 0 || timeOfDay.includes(timeKey);
                  const TimeIcon = timeKey === "DAY" ? Sun : Moon;
                  return (
                    <div
                      key={timeKey}
                      className={cn(
                        "flex items-center justify-center gap-2 border px-3 py-3 text-xs",
                        active
                          ? "border-ink bg-ink font-medium text-canvas"
                          : "border-border/60 bg-surface/40 text-ink-muted opacity-55"
                      )}
                    >
                      <TimeIcon className="h-4 w-4 text-gold" />
                      <span>{t.pdp.timeOfDay[timeKey]}</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Ideal Occasions */}
            <Card className="bg-canvas p-5">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {t.pdp.occasionTitle}
                </h4>
                <Compass className="h-4 w-4 text-gold" />
              </div>
              <div className="flex flex-wrap gap-2">
                {(occasions.length > 0
                  ? occasions
                  : [locale === "ar" ? "يومي ومناسبات" : "Daily & Occasions"]
                ).map((occ) => (
                  <Badge key={occ} variant="default" className="text-[11px]">
                    {occ}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Mood & Character */}
            <Card className="bg-canvas p-5">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {t.pdp.moodTitle}
                </h4>
                <Heart className="h-4 w-4 text-gold" />
              </div>
              <div className="flex flex-wrap gap-2">
                {(moods.length > 0
                  ? moods
                  : [locale === "ar" ? "أنيق وواثق" : "Confident & Refined"]
                ).map((mood) => (
                  <Badge key={mood} variant="gold" className="text-[11px]">
                    {mood}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>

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
                percent={Math.min(100, (longevityHours / 14) * 100)}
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

        {/* Customer Reviews + Visitor Submission (Moderated via Admin Pending Queue) */}
        <section
          id="customer-reviews"
          className="mt-20 border-t border-border pt-14"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                {t.pdp.reviewsEyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-normal text-ink sm:text-4xl">
                {t.pdp.reviewsTitle} ({initialReviews.length})
              </h2>
            </div>

            <div className="flex items-center gap-4 border border-border bg-surface/60 px-5 py-3">
              <span className="font-editorial text-3xl text-ink">
                {avgRating}
              </span>
              <div>
                <div className="flex items-center gap-0.5 text-gold">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        "h-3.5 w-3.5",
                        s <= Math.round(avgRating)
                          ? "fill-gold text-gold"
                          : "text-border"
                      )}
                    />
                  ))}
                </div>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {t.pdp.basedOnReviews.replace("{count}", String(reviewCount))}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Approved Reviews List */}
            <div className="space-y-4 lg:col-span-7">
              {initialReviews.length === 0 ? (
                <Card className="bg-surface/40 p-8 text-center">
                  <p className="text-sm text-ink-muted">
                    {t.pdp.noReviewsYet}
                  </p>
                </Card>
              ) : (
                initialReviews.map((rev) => (
                  <Card key={rev.id} className="bg-canvas p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {rev.imageUrl ? (
                          <img
                            src={rev.imageUrl}
                            alt={rev.customerName}
                            className="h-10 w-10 rounded-full border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-editorial text-base font-medium text-gold">
                            {rev.customerName.trim().slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-ink">
                              {rev.customerName}
                            </p>
                            {rev.isVerified && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gold">
                                <CheckCircle2 className="h-3 w-3" />
                                {t.pdp.verifiedBuyer}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={cn(
                                  "h-3 w-3",
                                  s <= rev.rating
                                    ? "fill-gold text-gold"
                                    : "text-border"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-ink-muted">
                        {new Date(rev.createdAt).toLocaleDateString(
                          locale === "ar" ? "ar-EG" : "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-ink sm:text-sm">
                      {rev.comment}
                    </p>
                  </Card>
                ))
              )}
            </div>

            {/* Visitor Review Submission Form */}
            <div className="lg:col-span-5">
              <Card className="sticky top-24 bg-surface/50 p-6 sm:p-7">
                <h3 className="font-editorial text-2xl text-ink">
                  {t.pdp.writeReviewTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {t.pdp.writeReviewSubtitle}
                </p>

                {submittedRevDone ? (
                  <div className="mt-6 border border-gold/60 bg-canvas p-6 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-gold" />
                    <p className="mt-3 text-xs leading-relaxed text-ink">
                      {t.pdp.reviewSubmittedPending}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setSubmittedRevDone(false)}
                    >
                      {t.pdp.writeReviewTitle}
                    </Button>
                  </div>
                ) : (
                  <form
                    noValidate
                    onSubmit={handleReviewSubmit}
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <Label className="mb-1.5">{t.pdp.ratingLabel}</Label>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() => setRevRating(starVal)}
                            aria-label={`${starVal}`}
                            className="p-1 transition-transform hover:scale-110"
                          >
                            <Star
                              className={cn(
                                "h-5 w-5",
                                starVal <= revRating
                                  ? "fill-gold text-gold"
                                  : "text-border"
                              )}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="rev-name" className="mb-1.5">
                        {t.pdp.reviewerName} *
                      </Label>
                      <Input
                        id="rev-name"
                        value={revName}
                        onChange={(e) => {
                          setRevName(e.target.value);
                          if (revErrors.customerName)
                            setRevErrors((prev) => ({
                              ...prev,
                              customerName: undefined,
                            }));
                        }}
                        placeholder={t.pdp.reviewerNamePlaceholder}
                        className={cn(
                          revErrors.customerName && "border-danger"
                        )}
                      />
                      {revErrors.customerName && (
                        <p className="mt-1 text-[11px] text-danger">
                          {revErrors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="rev-comment" className="mb-1.5">
                        {t.pdp.reviewComment} *
                      </Label>
                      <Textarea
                        id="rev-comment"
                        value={revComment}
                        onChange={(e) => {
                          setRevComment(e.target.value);
                          if (revErrors.comment)
                            setRevErrors((prev) => ({
                              ...prev,
                              comment: undefined,
                            }));
                        }}
                        placeholder={t.pdp.reviewCommentPlaceholder}
                        className={cn(
                          "min-h-[110px]",
                          revErrors.comment && "border-danger"
                        )}
                      />
                      {revErrors.comment && (
                        <p className="mt-1 text-[11px] text-danger">
                          {revErrors.comment}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      disabled={submittingRev}
                      className="w-full"
                    >
                      {submittingRev
                        ? t.pdp.submittingReview
                        : t.pdp.submitReview}
                    </Button>
                  </form>
                )}
              </Card>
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
          <div className="mx-auto flex max-w-[600px] items-center justify-between gap-3">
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
              size="md"
              onClick={handleAddToBag}
              disabled={activeVariant.stockQty <= 0}
              className="flex-1"
            >
              {activeVariant.stockQty <= 0
                ? t.pdp.outOfStock
                : t.pdp.addToBag}
            </Button>
            <Button
              type="button"
              variant="gold"
              size="md"
              onClick={handleBuyNow}
              disabled={activeVariant.stockQty <= 0}
            >
              {t.pdp.buyNow}
            </Button>
          </div>
        </div>
      )}
    </StoreShell>
  );
}
