import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/http/api-response";
import { UnauthorizedError } from "@/lib/http/errors";
import { adminLoginSchema } from "@/lib/validators";
import {
  attachAdminCookie,
  clearAdminCookie,
  signAdminToken,
} from "@/server/auth/jwt";
import { requireAdmin } from "@/server/auth/require-admin";
import { getStoreRepository } from "@/server/repositories";

export const adminAuthController = {
  async login(request: NextRequest) {
    try {
      const body = await request.json();
      const { email, password } = adminLoginSchema.parse(body);

      const repo = getStoreRepository();
      const admin = await repo.findAdminByEmail(email);

      if (!admin) {
        throw new UnauthorizedError("Invalid email or password");
      }

      const validPassword = await bcrypt.compare(password, admin.passwordHash);
      if (!validPassword) {
        throw new UnauthorizedError("Invalid email or password");
      }

      const token = await signAdminToken({
        sub: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      });

      const response = ok({
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
        token,
      });

      attachAdminCookie(response, token);
      return response;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async logout() {
    const response = ok({ loggedOut: true });
    clearAdminCookie(response);
    return response;
  },

  async me(request: NextRequest) {
    try {
      const admin = await requireAdmin(request);
      return ok({
        id: admin.sub,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
