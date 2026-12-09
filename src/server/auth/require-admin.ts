import type { NextRequest } from "next/server";
import { UnauthorizedError } from "@/lib/http/errors";
import { ADMIN_COOKIE_NAME, verifyAdminToken, type AdminTokenPayload } from "./jwt";

/**
 * Express-style route guard for `/api/admin/*` endpoints.
 * Accepts either the `HttpOnly` cookie or `Authorization: Bearer <token>`.
 */
export async function requireAdmin(request: NextRequest): Promise<AdminTokenPayload> {
  const cookieToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const token = cookieToken || bearerToken;
  if (!token) {
    throw new UnauthorizedError("Admin authentication is required");
  }

  const payload = await verifyAdminToken(token);
  if (!payload) {
    throw new UnauthorizedError("Invalid or expired admin session");
  }

  return payload;
}
