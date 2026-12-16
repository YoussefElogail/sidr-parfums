import { handleApiError, ok } from "@/lib/http/api-response";
import { getStoreRepository } from "@/server/repositories";

export async function GET() {
  try {
    const repo = getStoreRepository();
    const list = await repo.listTestimonials(true);
    return ok(list);
  } catch (error) {
    return handleApiError(error);
  }
}
