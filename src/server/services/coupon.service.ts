import { BadRequestError } from "@/lib/http/errors";
import { getStoreRepository } from "@/server/repositories";
import type {
  CreateCouponData,
  UpdateCouponData,
} from "@/server/repositories/store.repository";
import type { CouponDTO, CurrencyCode } from "@/types/store";
import { computeCouponDiscountEgp, convertFromEgp } from "./pricing.service";

export const couponService = {
  async validateCoupon(params: {
    code: string;
    subtotalEgp: number;
    currency: CurrencyCode;
  }): Promise<{
    coupon: CouponDTO;
    discountEgp: number;
    discountInCurrency: number;
  }> {
    const repo = getStoreRepository();
    const coupon = await repo.getCouponByCode(params.code);

    if (!coupon || !coupon.isActive) {
      throw new BadRequestError("Promo code is invalid or inactive");
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      throw new BadRequestError("Promo code has expired");
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestError("Promo code usage limit has been reached");
    }

    if (params.subtotalEgp < coupon.minOrderAmount) {
      throw new BadRequestError(
        `Minimum order amount for ${coupon.code} is ${coupon.minOrderAmount} EGP`
      );
    }

    const settings = await repo.getSettings();
    const discountEgp = computeCouponDiscountEgp(coupon, params.subtotalEgp);
    const discountInCurrency = convertFromEgp(
      discountEgp,
      params.currency,
      settings
    );

    return { coupon, discountEgp, discountInCurrency };
  },

  async listCoupons() {
    const repo = getStoreRepository();
    return repo.listCoupons();
  },

  async createCoupon(data: CreateCouponData) {
    const repo = getStoreRepository();
    return repo.createCoupon(data);
  },

  async updateCoupon(id: string, data: UpdateCouponData) {
    const repo = getStoreRepository();
    return repo.updateCoupon(id, data);
  },

  async deleteCoupon(id: string) {
    const repo = getStoreRepository();
    await repo.deleteCoupon(id);
  },
};
