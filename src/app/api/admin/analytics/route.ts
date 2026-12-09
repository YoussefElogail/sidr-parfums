import type { NextRequest } from "next/server";
import { adminAnalyticsController } from "@/server/controllers/admin-analytics.controller";

export async function GET(request: NextRequest) {
  return adminAnalyticsController.getOverview(request);
}
