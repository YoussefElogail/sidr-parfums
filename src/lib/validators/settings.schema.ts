import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const storeBranchSchema = z.object({
  id: z.string().trim().min(1),
  nameAr: z.string().trim().min(1),
  nameEn: z.string().trim().min(1),
  addressAr: z.string().trim().min(1),
  addressEn: z.string().trim().min(1),
  phone: z.string().trim().optional().or(z.literal("")),
  mapUrl: z.string().trim().optional().or(z.literal("")),
});

const siteConfigSchema = z
  .object({
    enabledCurrencies: z
      .array(z.enum(["EGP", "SAR", "AED"]))
      .min(1)
      .optional(),
    enabledLocales: z.array(z.enum(["ar", "en"])).min(1).optional(),
    defaultLocale: z.enum(["ar", "en"]).optional(),
    contactPhone: z.string().trim().optional(),
    contactEmail: z.string().trim().email().optional().or(z.literal("")),
    workingHoursAr: z.string().trim().optional(),
    workingHoursEn: z.string().trim().optional(),
    branches: z.array(storeBranchSchema).optional(),
    socialLinks: z
      .object({
        instagram: z.string().trim().optional().or(z.literal("")),
        facebook: z.string().trim().optional().or(z.literal("")),
        tiktok: z.string().trim().optional().or(z.literal("")),
      })
      .optional(),
    enabledPayments: z
      .object({
        COD: z.boolean(),
        INSTAPAY: z.boolean(),
        WHATSAPP: z.boolean(),
      })
      .optional(),
    vodafoneCashNumber: z.string().trim().optional().or(z.literal("")),
    metaPixelId: z.string().trim().optional().or(z.literal("")),
    googleAnalyticsId: z.string().trim().optional().or(z.literal("")),
    defaultLowStockThreshold: z.coerce.number().int().min(0).max(500).optional(),
    buy2Get1Offer: z
      .object({
        enabled: z.boolean(),
        titleAr: z.string().trim().min(2),
        titleEn: z.string().trim().min(2),
        subtitleAr: z.string().trim().min(2),
        subtitleEn: z.string().trim().min(2),
      })
      .optional(),
  })
  .optional();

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
  siteConfig: siteConfigSchema,
});
