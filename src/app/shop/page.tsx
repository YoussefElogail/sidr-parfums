import { ShopView } from "@/components/storefront/ShopView";
import { catalogService } from "@/server/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const normalizedCategory = category?.trim() || "all";

  const [productsResult, categories] = await Promise.all([
    catalogService.listProducts({
      category: normalizedCategory !== "all" ? normalizedCategory : undefined,
      sort: "featured",
      limit: 30,
    }),
    catalogService.listCategories(),
  ]);

  return (
    <ShopView
      initialProducts={productsResult.items}
      initialCategories={categories}
      initialCategory={normalizedCategory}
    />
  );
}
