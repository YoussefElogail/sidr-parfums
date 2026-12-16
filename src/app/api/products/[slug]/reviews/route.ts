import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import { NotFoundError } from "@/lib/http/errors";
import { publicProductReviewSchema } from "@/lib/validators";
import { getStoreRepository } from "@/server/repositories";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const repo = getStoreRepository();
    const product = await repo.getProductBySlug(slug);
    if (!product) {
      throw new NotFoundError("Fragrance not found");
    }
    const reviews = await repo.listProductReviews({
      productId: product.id,
      status: "APPROVED",
    });
    return ok(reviews);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const repo = getStoreRepository();
    const product = await repo.getProductBySlug(slug);
    if (!product) {
      throw new NotFoundError("Fragrance not found");
    }
    const body = await request.json();
    const input = publicProductReviewSchema.parse(body);

    const review = await repo.createProductReview({
      productId: product.id,
      customerName: input.customerName,
      rating: input.rating,
      comment: input.comment,
      imageUrl: input.imageUrl || null,
      isVerified: false,
      status: "PENDING",
    });
    return created(review);
  } catch (error) {
    return handleApiError(error);
  }
}
