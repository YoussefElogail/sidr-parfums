import { ShopView } from "@/components/storefront/ShopView";
import { catalogService } from "@/server/services/catalog.service";
import type { AudienceType } from "@/types/store";

export const dynamic = "force-dynamic";

type SortParam =
  | "featured"
  | "best-sellers"
  | "price-asc"
  | "price-desc"
  | "newest";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    audience?: string;
    offers?: string;
    sort?: string;
  }>;
}) {
  const { category, audience, offers, sort } = await searchParams;
  const normalizedCategory = category?.trim() || "all";
  const audUpper = audience?.toUpperCase();
  const normalizedAudience: AudienceType | undefined =
    audUpper === "MEN" || audUpper === "WOMEN" || audUpper === "UNISEX"
      ? audUpper
      : undefined;
  const normalizedOffers = offers === "true";
  const validSorts: SortParam[] = [
    "featured",
    "best-sellers",
    "price-asc",
    "price-desc",
    "newest",
  ];
  const normalizedSort: SortParam =
    sort && validSorts.includes(sort as SortParam)
      ? (sort as SortParam)
      : "featured";

  const [productsResult, categories] = await Promise.all([
    catalogService.listProducts({
      category: normalizedCategory !== "all" ? normalizedCategory : undefined,
      audience: normalizedAudience,
      offers: normalizedOffers || undefined,
      sort: normalizedSort,
      limit: 30,
    }),
    catalogService.listCategories(),
  ]);

  return (
    <ShopView
      initialProducts={productsResult.items}
      initialCategories={categories}
      initialCategory={normalizedCategory}
      initialAudience={normalizedAudience ?? "ALL"}
      initialOffers={normalizedOffers}
      initialSort={normalizedSort}
    />
  );
}
