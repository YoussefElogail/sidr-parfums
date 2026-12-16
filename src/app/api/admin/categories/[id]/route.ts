import type { NextRequest } from "next/server";
import { catalogController } from "@/server/controllers/catalog.controller";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return catalogController.adminUpdateCategory(request, id);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return catalogController.adminDeleteCategory(request, id);
}
