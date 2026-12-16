import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { adminUpdateProductReviewSchema } from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = await request.json();
    const input = adminUpdateProductReviewSchema.parse(body);
    const repo = getStoreRepository();
    const updated = await repo.updateProductReview(id, {
      ...(input.customerName !== undefined
        ? { customerName: input.customerName }
        : {}),
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.comment !== undefined ? { comment: input.comment } : {}),
      ...(input.imageUrl !== undefined
        ? { imageUrl: input.imageUrl || null }
        : {}),
      ...(input.isVerified !== undefined ? { isVerified: input.isVerified } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    });
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const repo = getStoreRepository();
    await repo.deleteProductReview(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
