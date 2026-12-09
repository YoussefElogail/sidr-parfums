import type { NextRequest } from "next/server";
import { couponController } from "@/server/controllers/coupon.controller";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return couponController.adminUpdate(request, id);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return couponController.adminDelete(request, id);
}
