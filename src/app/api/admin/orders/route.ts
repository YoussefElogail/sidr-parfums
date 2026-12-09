import type { NextRequest } from "next/server";
import { orderController } from "@/server/controllers/order.controller";

export async function GET(request: NextRequest) {
  return orderController.adminListOrders(request);
}
