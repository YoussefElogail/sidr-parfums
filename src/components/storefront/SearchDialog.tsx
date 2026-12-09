"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { dictionary } from "@/lib/i18n/dictionaries";
import { formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { ProductDTO } from "@/types/store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function SearchDialog() {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const isSearchOpen = useStoreUI((s) => s.isSearchOpen);
  const setSearchOpen = useStoreUI((s) => s.setSearchOpen);

  const t = dictionary[locale];
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<ProductDTO[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(query.trim())}&limit=6`
        );
        const json = await res.json();
        if (json?.success) {
          setResults(json.data);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, isSearchOpen]);

  return (
    <Dialog open={isSearchOpen} onOpenChange={setSearchOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t.nav.searchTitle}</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="ps-10"
          />
        </div>

        <div className="mt-4 max-h-[340px] divide-y divide-border overflow-y-auto border-t border-border">
          {loading ? (
            <p className="py-6 text-center text-xs text-ink-muted">...</p>
          ) : results.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">
              {t.nav.noResults}
            </p>
          ) : (
            results.map((prod) => {
              const name = locale === "ar" ? prod.nameAr : prod.nameEn;
              const sub = locale === "ar" ? prod.subtitleAr : prod.subtitleEn;
              const minPrice = prod.variants[0]?.price ?? 0;
              return (
                <Link
                  key={prod.id}
                  href={`/products/${prod.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-4 py-3 hover:bg-surface px-2 transition-colors"
                >
                  <img
                    src={prod.images[0]}
                    alt={name}
                    className="h-14 w-14 border border-border bg-surface object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-editorial text-lg text-ink">{name}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {sub}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-ink">
                    {formatCurrency(
                      minPrice,
                      currency,
                      settings.currencyRates,
                      locale
                    )}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
