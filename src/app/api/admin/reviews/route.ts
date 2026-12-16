import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import { NotFoundError } from "@/lib/http/errors";
import { adminCreateProductReviewSchema } from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";
import type { ReviewStatusType } from "@/types/store";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const statusParam = request.nextUrl.searchParams.get("status")?.toUpperCase();
    const status: ReviewStatusType | undefined =
      statusParam === "PENDING" ||
      statusParam === "APPROVED" ||
      statusParam === "REJECTED"
        ? statusParam
        : undefined;

    const repo = getStoreRepository();
    const list = await repo.listProductReviews(status ? { status } : undefined);
    return ok(list);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await request.json();
    const input = adminCreateProductReviewSchema.parse(body);
    const repo = getStoreRepository();

    const product = await repo.getProductById(input.productId);
    if (!product) {
      throw new NotFoundError("Selected fragrance not found");
    }

    const review = await repo.createProductReview({
      productId: input.productId,
      customerName: input.customerName,
      rating: input.rating,
      comment: input.comment,
      imageUrl: input.imageUrl || null,
      isVerified: input.isVerified,
      status: input.status,
    });
    return created(review);
  } catch (error) {
    return handleApiError(error);
  }
}
