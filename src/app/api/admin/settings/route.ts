import type { NextRequest } from "next/server";
import { settingsController } from "@/server/controllers/settings.controller";

export async function PATCH(request: NextRequest) {
  return settingsController.adminUpdateSettings(request);
}
