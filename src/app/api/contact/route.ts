import type { NextRequest } from "next/server";
import { created, handleApiError } from "@/lib/http/api-response";
import { createContactMessageSchema } from "@/lib/validators";
import { getStoreRepository } from "@/server/repositories";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = createContactMessageSchema.parse(body);
    const repo = getStoreRepository();
    const saved = await repo.createContactMessage({
      name: input.name,
      phone: input.phone || undefined,
      email: input.email,
      subject: input.subject || undefined,
      message: input.message,
    });
    return created(saved);
  } catch (error) {
    return handleApiError(error);
  }
}
