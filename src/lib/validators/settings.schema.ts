import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const updateStoreSettingsSchema = z.object({
  brandNameAr: z.string().trim().min(2).optional(),
  brandNameEn: z.string().trim().min(2).optional(),
  taglineAr: z.string().trim().min(2).optional(),
  taglineEn: z.string().trim().min(2).optional(),
  logoUrl: z.string().trim().nullable().optional(),
  themeTokens: z
    .object({
      background: z.string().trim().min(4),
      surface: z.string().trim().min(4),
      primary: z.string().trim().min(4),
      accent: z.string().trim().min(4),
      border: z.string().trim().min(4),
      mutedText: z.string().trim().min(4),
    })
    .optional(),
  defaultCurrency: z.enum(["EGP", "SAR", "AED"]).optional(),
  currencyRates: z
    .object({
      EGP: z.coerce.number().positive(),
      SAR: z.coerce.number().positive(),
      AED: z.coerce.number().positive(),
    })
    .optional(),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{8,15}$/, "WhatsApp number must contain digits only (e.g. 201000000000)")
    .optional(),
  instapayHandle: z.string().trim().min(3).max(80).optional(),
  shippingFees: z.record(z.coerce.number().nonnegative()).optional(),
  freeShippingMin: z.coerce.number().nonnegative().optional(),
  announcementAr: z.string().trim().min(2).optional(),
  announcementEn: z.string().trim().min(2).optional(),
});
