import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const repo = getStoreRepository();
    const messages = await repo.listContactMessages();
    return ok(messages);
  } catch (error) {
    return handleApiError(error);
  }
}
