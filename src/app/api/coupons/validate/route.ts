import type { NextRequest } from "next/server";
import { couponController } from "@/server/controllers/coupon.controller";

export async function POST(request: NextRequest) {
  return couponController.validate(request);
}
