import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import { createTestimonialSchema } from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const repo = getStoreRepository();
    const list = await repo.listTestimonials(false);
    return ok(list);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await request.json();
    const input = createTestimonialSchema.parse(body);
    const repo = getStoreRepository();
    const createdItem = await repo.createTestimonial({
      name: input.name,
      rating: input.rating,
      commentAr: input.commentAr,
      commentEn: input.commentEn || null,
      imageUrl: input.imageUrl || null,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    });
    return created(createdItem);
  } catch (error) {
    return handleApiError(error);
  }
}
