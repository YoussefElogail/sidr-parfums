import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { updateTestimonialSchema } from "@/lib/validators";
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
    const input = updateTestimonialSchema.parse(body);
    const repo = getStoreRepository();
    const updated = await repo.updateTestimonial(id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.commentAr !== undefined ? { commentAr: input.commentAr } : {}),
      ...(input.commentEn !== undefined
        ? { commentEn: input.commentEn || null }
        : {}),
      ...(input.imageUrl !== undefined
        ? { imageUrl: input.imageUrl || null }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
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
    await repo.deleteTestimonial(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
