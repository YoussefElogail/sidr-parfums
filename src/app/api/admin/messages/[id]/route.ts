import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/http/api-response";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";

const markSchema = z.object({
  isRead: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    const body = await request.json();
    const { isRead } = markSchema.parse(body);
    const repo = getStoreRepository();
    const updated = await repo.markContactMessageRead(id, isRead);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    const repo = getStoreRepository();
    await repo.deleteContactMessage(id);
    return ok({ deleted: true, id });
  } catch (error) {
    return handleApiError(error);
  }
}
