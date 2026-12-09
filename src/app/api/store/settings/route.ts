import { settingsController } from "@/server/controllers/settings.controller";

export async function GET() {
  return settingsController.getPublicSettings();
}
