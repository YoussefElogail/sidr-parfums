"use client";

import * as React from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency, formatFragranceCount } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { AudienceType, CategoryDTO, ProductDTO } from "@/types/store";
import { Button } from "@/components/ui/button";
import { StaggerGrid, StaggerItem } from "@/components/ui/motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StoreShell } from "@/components/storefront/StoreShell";

const KEY_NOTES = [
  { key: "Oud", en: "Oud", ar: "عود" },
  { key: "Saffron", en: "Saffron", ar: "زعفران" },
  { key: "Amber", en: "Amber", ar: "عنبر" },
  { key: "Rose", en: "Rose", ar: "ورد" },
  { key: "Vanilla", en: "Vanilla", ar: "فانيليا" },
  { key: "Sandalwood", en: "Sandalwood", ar: "صندل" },
];

type SortOption =
  | "featured"
  | "best-sellers"
  | "price-asc"
  | "price-desc"
  | "newest";

export function ShopView({
  initialProducts,
  initialCategories,
  initialCategory = "all",
}: {
  initialProducts: ProductDTO[];
  initialCategories: CategoryDTO[];
  initialCategory?: string;
}) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const t = dictionary[locale];

  const [categories] = React.useState<CategoryDTO[]>(initialCategories);
  const [products, setProducts] = React.useState<ProductDTO[]>(initialProducts);
  const [loading, setLoading] = React.useState(false);

  const [selectedCategory, setSelectedCategory] = React.useState(
    initialCategory || "all"
  );
  const [selectedAudience, setSelectedAudience] = React.useState<
    "ALL" | AudienceType
  >("ALL");
  const [selectedNote, setSelectedNote] = React.useState<string>("");
  const [maxPriceEgp, setMaxPriceEgp] = React.useState<number>(6000);
  const [sort, setSort] = React.useState<SortOption>("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  // Skip initial fetch when defaults match SSR payload
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let active = true;
    setLoading(true);

    const qs = new URLSearchParams();
    if (selectedCategory !== "all") qs.set("category", selectedCategory);
    if (selectedAudience !== "ALL") qs.set("audience", selectedAudience);
    if (selectedNote) qs.set("note", selectedNote);
    if (maxPriceEgp < 6000) qs.set("maxPrice", String(maxPriceEgp));
    qs.set("sort", sort);
    qs.set("limit", "30");

    fetch(`/api/products?${qs.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (active && j?.success) {
          setProducts(j.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, selectedAudience, selectedNote, maxPriceEgp, sort]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedAudience("ALL");
    setSelectedNote("");
    setMaxPriceEgp(6000);
    setSort("featured");
  };

  return (
    <StoreShell>
      {/* Editorial Page Header */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            <Link href="/" className="hover:text-ink">
              {t.shop.breadcrumbHome}
            </Link>
            <span>/</span>
            <span className="text-ink">{t.shop.breadcrumbShop}</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-editorial text-4xl font-normal tracking-tight text-ink sm:text-5xl">
                {t.shop.title}
              </h1>
              <p className="mt-2 max-w-xl text-xs text-ink-muted sm:text-sm">
                {t.shop.subtitle}
              </p>
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              {formatFragranceCount(products.length, locale)}
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar */}
      <section className="border-b border-border bg-canvas">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "min-h-[38px] border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
                  selectedCategory === "all"
                    ? "border-ink bg-ink text-canvas"
                    : "border-border bg-canvas text-ink hover:border-ink"
                )}
              >
                {t.shop.all}
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={cn(
                      "min-h-[38px] border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-border bg-canvas text-ink hover:border-ink"
                    )}
                  >
                    {locale === "ar" ? cat.nameAr : cat.nameEn}
                  </button>
                );
              })}
            </div>

            {/* Mobile Filter Button + Shadcn Sort Select */}
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {t.shop.filters}
              </Button>

              <Select
                value={sort}
                onValueChange={(val) => setSort(val as SortOption)}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger
                  aria-label={t.shop.sortLabel}
                  className="h-10 min-w-[180px] text-[11px] font-medium uppercase tracking-[0.08em]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">{t.shop.sorts.featured}</SelectItem>
                  <SelectItem value="best-sellers">
                    {t.shop.sorts["best-sellers"]}
                  </SelectItem>
                  <SelectItem value="price-asc">
                    {t.shop.sorts["price-asc"]}
                  </SelectItem>
                  <SelectItem value="price-desc">
                    {t.shop.sorts["price-desc"]}
                  </SelectItem>
                  <SelectItem value="newest">{t.shop.sorts.newest}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Secondary Row (Desktop): Audience + Key Notes + Max Price */}
          <div className="mt-4 hidden flex-wrap items-center justify-between gap-6 border-t border-border pt-4 lg:flex">
            <div className="flex items-center gap-2">
              <span className="me-1 text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                {t.shop.audienceLabel}:
              </span>
              {(["ALL", "UNISEX", "MEN", "WOMEN"] as const).map((aud) => (
                <button
                  key={aud}
                  type="button"
                  onClick={() => setSelectedAudience(aud)}
                  className={cn(
                    "border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] transition-colors",
                    selectedAudience === aud
                      ? "border-ink bg-ink text-canvas"
                      : "border-border text-ink-muted hover:border-ink hover:text-ink"
                  )}
                >
                  {t.shop.audiences[aud]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="me-1 text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                {t.shop.notesLabel}:
              </span>
              {KEY_NOTES.map((note) => {
                const active = selectedNote === note.key;
                return (
                  <button
                    key={note.key}
                    type="button"
                    onClick={() => setSelectedNote(active ? "" : note.key)}
                    className={cn(
                      "border px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] transition-colors",
                      active
                        ? "border-gold bg-gold-soft text-ink"
                        : "border-border text-ink-muted hover:border-ink"
                    )}
                  >
                    {locale === "ar" ? note.ar : note.en}
                  </button>
                );
              })}
            </div>

            <div className="flex min-w-[230px] items-center gap-3">
              <span className="whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {t.shop.maxPrice}:{" "}
                <strong className="text-ink">
                  {formatCurrency(
                    maxPriceEgp,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </strong>
              </span>
              <Slider
                value={[maxPriceEgp]}
                min={1000}
                max={6000}
                step={250}
                onValueChange={([val]) => setMaxPriceEgp(val)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="space-y-3 border border-border p-4">
                <Skeleton className="aspect-[4/5] w-full" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-border bg-surface py-16 text-center">
            <p className="font-editorial text-2xl text-ink">
              {t.shop.emptyTitle}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-5"
            >
              {t.shop.emptyAction}
            </Button>
          </div>
        ) : (
          <StaggerGrid
            key={`${selectedCategory}-${selectedAudience}-${selectedNote}-${sort}-${products.length}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {products.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* Mobile Filters Sheet */}
      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="end">
          <SheetHeader>
            <SheetTitle>{t.shop.filters}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {t.shop.audienceLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {(["ALL", "UNISEX", "MEN", "WOMEN"] as const).map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => setSelectedAudience(aud)}
                    className={cn(
                      "min-h-[38px] border px-3.5 py-2 text-[10px] uppercase tracking-[0.1em]",
                      selectedAudience === aud
                        ? "border-ink bg-ink text-canvas"
                        : "border-border text-ink"
                    )}
                  >
                    {t.shop.audiences[aud]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {t.shop.notesLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {KEY_NOTES.map((note) => {
                  const active = selectedNote === note.key;
                  return (
                    <button
                      key={note.key}
                      type="button"
                      onClick={() => setSelectedNote(active ? "" : note.key)}
                      className={cn(
                        "min-h-[38px] border px-3.5 py-2 text-[10px] uppercase tracking-[0.1em]",
                        active
                          ? "border-gold bg-gold-soft text-ink"
                          : "border-border text-ink"
                      )}
                    >
                      {locale === "ar" ? note.ar : note.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {t.shop.maxPrice}:{" "}
                <strong className="text-ink">
                  {formatCurrency(
                    maxPriceEgp,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </strong>
              </p>
              <Slider
                value={[maxPriceEgp]}
                min={1000}
                max={6000}
                step={250}
                onValueChange={([val]) => setMaxPriceEgp(val)}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={resetFilters}
              >
                {t.shop.resetFilters}
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => setMobileFilterOpen(false)}
              >
                {t.cart.apply}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </StoreShell>
  );
}
