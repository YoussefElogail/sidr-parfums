"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { ProductDTO } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
  const imageSrc = product.images[0] || "/images/products/royal-oud-1.jpg";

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
      image: imageSrc,
    });

    toast.success(`${name} (${activeVariant.label}) — ${t.home.addedToBag}`);
    setCartOpen(true);
  };

  return (
    <article className="group flex flex-col border border-border bg-canvas transition-colors hover:border-ink/40">
      {/* Image Box */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-surface"
      >
        <motion.img
          src={imageSrc}
          alt={name}
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full object-cover"
        />
        {product.badge && (
          <div className="absolute start-3 top-3">
            <Badge variant={product.badge === "Best Seller" ? "gold" : "default"}>
              {product.badge}
            </Badge>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="font-editorial text-xl font-medium leading-tight text-ink hover:text-gold transition-colors"
            >
              {name}
            </Link>
            {activeVariant && (
              <span className="shrink-0 text-xs font-medium text-ink">
                {formatCurrency(
                  activeVariant.price,
                  currency,
                  settings.currencyRates,
                  locale
                )}
              </span>
            )}
          </div>

          <p className="mt-1.5 line-clamp-1 text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            {subtitle}
          </p>
        </div>

        {/* Volume Pills + Quick Add */}
        <div className="mt-4 space-y-3 pt-3 border-t border-border">
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={cn(
                    "border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] transition-colors",
                    selected
                      ? "border-ink bg-ink text-canvas"
                      : "border-border bg-canvas text-ink-muted hover:border-ink hover:text-ink"
                  )}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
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
    </article>
  );
}
