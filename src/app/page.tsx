import { HomeView } from "@/components/storefront/HomeView";
import { catalogService } from "@/server/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [productsResult, categories] = await Promise.all([
    catalogService.listProducts({ sort: "featured", limit: 12 }),
    catalogService.listCategories(),
  ]);

  return (
    <HomeView
      initialProducts={productsResult.items}
      initialCategories={categories}
    />
  );
}
