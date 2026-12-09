import type { NextRequest } from "next/server";
import { adminAuthController } from "@/server/controllers/admin-auth.controller";

export async function GET(request: NextRequest) {
  return adminAuthController.me(request);
}
