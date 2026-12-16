import { HomeView } from "@/components/storefront/HomeView";
import { getStoreRepository } from "@/server/repositories";
import { catalogService } from "@/server/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const repo = getStoreRepository();
  const [bestSellersResult, allProductsResult, categories, testimonials] =
    await Promise.all([
      catalogService.listProducts({ sort: "best-sellers", limit: 8 }),
      catalogService.listProducts({ sort: "featured", limit: 12 }),
      catalogService.listCategories(),
      repo.listTestimonials(true),
    ]);

  return (
    <HomeView
      initialProducts={allProductsResult.items}
      bestSellers={bestSellersResult.items.slice(0, 4)}
      initialCategories={categories}
      initialTestimonials={testimonials}
    />
  );
}
