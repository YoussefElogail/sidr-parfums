import type { NextRequest } from "next/server";
import { orderController } from "@/server/controllers/order.controller";

export async function POST(request: NextRequest) {
  return orderController.createOrder(request);
}
