import { getStoreRepository } from "@/server/repositories";
import type { StoreSettingsDTO } from "@/types/store";

export const settingsService = {
  async getStoreSettings() {
    const repo = getStoreRepository();
    return repo.getSettings();
  },

  async updateStoreSettings(data: Partial<StoreSettingsDTO>) {
    const repo = getStoreRepository();
    return repo.updateSettings(data);
  },
};
