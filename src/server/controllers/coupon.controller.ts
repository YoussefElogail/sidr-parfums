import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import {
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema,
} from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { couponService } from "@/server/services/coupon.service";

export const couponController = {
  async validate(request: NextRequest) {
    try {
      const body = await request.json();
      const input = validateCouponSchema.parse(body);
      const result = await couponService.validateCoupon(input);
      return ok(result);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminList(request: NextRequest) {
    try {
      await requireAdmin(request);
      const coupons = await couponService.listCoupons();
      return ok(coupons);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminCreate(request: NextRequest) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = createCouponSchema.parse(body);
      const coupon = await couponService.createCoupon(input);
      return created(coupon);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminUpdate(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = updateCouponSchema.parse(body);
      const coupon = await couponService.updateCoupon(id, input);
      return ok(coupon);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminDelete(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      await couponService.deleteCoupon(id);
      return ok({ deleted: true, id });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
