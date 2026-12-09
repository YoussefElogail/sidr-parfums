import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { requireAdmin } from "@/server/auth/require-admin";
import { analyticsService } from "@/server/services/analytics.service";

export const adminAnalyticsController = {
  async getOverview(request: NextRequest) {
    try {
      await requireAdmin(request);
      const overview = await analyticsService.getDashboardOverview();
      return ok(overview);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
