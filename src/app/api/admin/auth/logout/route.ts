import { adminAuthController } from "@/server/controllers/admin-auth.controller";

export async function POST() {
  return adminAuthController.logout();
}
