import type { NextRequest } from "next/server";
import { adminAuthController } from "@/server/controllers/admin-auth.controller";

export async function POST(request: NextRequest) {
  return adminAuthController.login(request);
}
