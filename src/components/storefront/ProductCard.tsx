"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  getVariantDiscountPercent,
  localizeBadge,
  localizeVariantLabel,
} from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { ProductDTO } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ProductCard({ product }: { product: ProductDTO }) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const addToCart = useStoreUI((s) => s.addToCart);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);

  const t = dictionary[locale];
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    product.variants[0]?.id ?? ""
  );

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const subtitle = locale === "ar" ? product.subtitleAr : product.subtitleEn;
  const badgeLabel = localizeBadge(product.badge, locale);
  const discountPct = activeVariant
    ? getVariantDiscountPercent(
        activeVariant.price,
        activeVariant.compareAtPrice
      )
    : null;

  const primaryImage = product.images[0] || "/images/products/royal-oud-1.jpg";
  const secondaryImage =
    product.images.length > 1 && product.images[1] !== primaryImage
      ? product.images[1]
      : null;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activeVariant || activeVariant.stockQty <= 0) return;

    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      variantLabel: activeVariant.label,
      concentration: product.concentration,
      unitPriceEgp: activeVariant.price,
      image: primaryImage,
    });

    toast.success(
      `${name} (${localizeVariantLabel(activeVariant.label, locale)}) — ${t.home.addedToBag}`
    );
    setCartOpen(true);
  };

  return (
    <Card className="group flex h-full flex-col transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-[0_10px_30px_-15px_rgba(20,20,20,0.14)]">
      {/* Image Box with Hover Lifestyle Swap */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-surface"
      >
        <img
          src={primaryImage}
          alt={name}
          className={cn(
            "h-full w-full object-cover transition-all duration-700 ease-luxury",
            secondaryImage
              ? "group-hover:scale-105 group-hover:opacity-0"
              : "group-hover:scale-105"
          )}
        />
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${name} editorial`}
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 ease-luxury group-hover:scale-100 group-hover:opacity-100"
          />
        )}

        {/* Badges */}
        <div className="absolute start-3 top-3 z-10 flex flex-wrap gap-1.5">
          {badgeLabel && (
            <Badge variant={product.badge === "Best Seller" ? "gold" : "default"}>
              {badgeLabel}
            </Badge>
          )}
          {discountPct !== null && (
            <Badge variant="dark">
              {locale === "ar" ? `خصم ${discountPct}٪` : `-${discountPct}%`}
            </Badge>
          )}
        </div>

        {/* Frosted Hover Pill */}
        <span className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex translate-y-1 items-center justify-center border border-canvas/60 bg-ink/75 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-canvas opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {t.home.viewFragrance}
        </span>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="line-clamp-2 font-editorial text-lg font-medium leading-tight text-ink transition-colors hover:text-gold"
            >
              {name}
            </Link>
            {activeVariant && (
              <div className="shrink-0 text-end">
                <span className="block whitespace-nowrap text-xs font-medium text-ink">
                  {formatCurrency(
                    activeVariant.price,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </span>
                {activeVariant.compareAtPrice &&
                  activeVariant.compareAtPrice > activeVariant.price && (
                    <span className="block whitespace-nowrap text-[10px] text-ink-muted line-through">
                      {formatCurrency(
                        activeVariant.compareAtPrice,
                        currency,
                        settings.currencyRates,
                        locale
                      )}
                    </span>
                  )}
              </div>
            )}
          </div>

          <p className="mt-1.5 line-clamp-1 text-[10px] uppercase tracking-[0.1em] text-ink-muted">
            {subtitle}
          </p>
        </div>

        {/* Volume Pills + Quick Add */}
        <div className="mt-4 space-y-3 border-t border-border pt-3">
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={cn(
                    "min-h-[34px] border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] transition-colors",
                    selected
                      ? "border-ink bg-ink text-canvas"
                      : "border-border bg-canvas text-ink-muted hover:border-ink hover:text-ink"
                  )}
                >
                  {localizeVariantLabel(variant.label, locale)}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleQuickAdd}
            disabled={!activeVariant || activeVariant.stockQty <= 0}
            className="w-full"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            {activeVariant && activeVariant.stockQty <= 0
              ? t.pdp.outOfStock
              : t.home.quickAdd}
          </Button>
        </div>
      </div>
    </Card>
  );
}
