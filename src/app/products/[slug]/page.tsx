import { notFound } from "next/navigation";
import { ProductDetailsView } from "@/components/storefront/ProductDetailsView";
import { getStoreRepository } from "@/server/repositories";
import { catalogService } from "@/server/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const { product, related } = await catalogService.getProductDetailsBySlug(
      slug
    );
    const repo = getStoreRepository();
    const reviews = await repo.listProductReviews({
      productId: product.id,
      status: "APPROVED",
    });
    return (
      <ProductDetailsView
        product={product}
        related={related}
        initialReviews={reviews}
      />
    );
  } catch {
    notFound();
  }
}
