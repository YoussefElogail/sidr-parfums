import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { updateStoreSettingsSchema } from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { settingsService } from "@/server/services/settings.service";
import type { StoreSettingsDTO } from "@/types/store";

export const settingsController = {
  async getPublicSettings() {
    try {
      const settings = await settingsService.getStoreSettings();
      return ok(settings);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminUpdateSettings(request: NextRequest) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = updateStoreSettingsSchema.parse(body);
      const updated = await settingsService.updateStoreSettings(
        input as Partial<StoreSettingsDTO>
      );
      return ok(updated);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
