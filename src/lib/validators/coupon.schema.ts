import { z } from "zod";

export const validateCouponSchema = z.object({
  code: z.string().trim().min(2, "Coupon code is required").toUpperCase(),
  subtotalEgp: z.coerce.number().nonnegative(),
  currency: z.enum(["EGP", "SAR", "AED"]).default("EGP"),
});

export const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[A-Z0-9_-]+$/i, "Coupon code must be alphanumeric")
    .toUpperCase(),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.coerce.number().positive(),
  minOrderAmount: z.coerce.number().nonnegative().default(0),
  maxUses: z.coerce.number().int().positive().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const updateCouponSchema = createCouponSchema.partial();
