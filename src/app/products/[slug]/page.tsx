import { notFound } from "next/navigation";
import { ProductDetailsView } from "@/components/storefront/ProductDetailsView";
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
    return <ProductDetailsView product={product} related={related} />;
  } catch {
    notFound();
  }
}
