import { HomeView } from "@/components/storefront/HomeView";
import { catalogService } from "@/server/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [bestSellersResult, allProductsResult, categories] = await Promise.all([
    catalogService.listProducts({ sort: "best-sellers", limit: 8 }),
    catalogService.listProducts({ sort: "featured", limit: 12 }),
    catalogService.listCategories(),
  ]);

  return (
    <HomeView
      initialProducts={allProductsResult.items}
      bestSellers={bestSellersResult.items.slice(0, 4)}
      initialCategories={categories}
    />
  );
}
