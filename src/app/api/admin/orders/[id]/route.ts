import type { NextRequest } from "next/server";
import { orderController } from "@/server/controllers/order.controller";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return orderController.adminUpdateOrderStatus(request, id);
}
