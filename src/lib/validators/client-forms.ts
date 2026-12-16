import { z } from "zod";
import { dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/store";

export function formatZodFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export function createCheckoutFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    customerName: z
      .string()
      .trim()
      .min(2, v.minChars.replace("{min}", "2")),
    phoneLocal: z
      .string()
      .trim()
      .refine((val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 8 && digits.length <= 14;
      }, v.invalidPhone),
    customerEmail: z
      .string()
      .trim()
      .refine(
        (val) => val.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        v.invalidEmail
      ),
    country: z.string().trim().min(2, v.required),
    city: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    address: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
    notes: z.string().trim().max(500).optional(),
    instapayRef: z.string().trim().max(100).optional(),
  });
}

export function createContactFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    name: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    phone: z
      .string()
      .trim()
      .refine((val) => {
        if (!val) return true;
        const digits = val.replace(/\D/g, "");
        return digits.length >= 8 && digits.length <= 15;
      }, v.invalidPhone),
    email: z.string().trim().email(v.invalidEmail),
    subject: z.string().trim().max(150).optional(),
    message: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
  });
}

export function createTrackFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    orderNumber: z.string().trim().min(4, v.orderNumRequired),
    phone: z
      .string()
      .trim()
      .refine((val) => val.replace(/\D/g, "").length >= 6, v.invalidPhone),
  });
}

export function createNewsletterFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    email: z.string().trim().email(v.invalidEmail),
  });
}

export function createPromoFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    code: z.string().trim().min(2, v.promoRequired),
  });
}

export function createAdminLoginFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    email: z.string().trim().email(v.invalidEmail),
    password: z.string().min(6, v.passwordMin),
  });
}

export function createAdminCategoryFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    nameEn: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    nameAr: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    slug: z
      .string()
      .trim()
      .min(2, v.minChars.replace("{min}", "2"))
      .regex(/^[a-z0-9-]+$/, v.invalidSlug),
    descriptionEn: z.string().trim().optional(),
    descriptionAr: z.string().trim().optional(),
    imageUrl: z.string().trim().optional(),
    sortOrder: z.coerce
      .number({ message: v.nonNegativeNumber })
      .int(v.nonNegativeNumber)
      .min(0, v.nonNegativeNumber),
  });
}

export function createAdminCouponFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    code: z.string().trim().min(3, v.minChars.replace("{min}", "3")),
    discountType: z.enum(["PERCENT", "FIXED"]),
    discountValue: z.coerce
      .number({ message: v.positiveNumber })
      .positive(v.positiveNumber),
    minOrderAmount: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
  });
}

export function createAdminProductFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;

  const variantRowSchema = z
    .object({
      label: z.string().trim().min(1, v.required),
      sku: z.string().trim().optional(),
      price: z.coerce
        .number({ message: v.positiveNumber })
        .positive(v.positiveNumber),
      compareAtPrice: z.string().trim().optional(),
      stockQty: z.coerce
        .number({ message: v.nonNegativeNumber })
        .int(v.nonNegativeNumber)
        .min(0, v.nonNegativeNumber),
      lowStockThreshold: z.coerce
        .number({ message: v.nonNegativeNumber })
        .int(v.nonNegativeNumber)
        .min(0, v.nonNegativeNumber),
    })
    .superRefine((row, ctx) => {
      if (row.compareAtPrice && row.compareAtPrice.length > 0) {
        const cmp = Number(row.compareAtPrice);
        if (Number.isNaN(cmp) || cmp <= row.price) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["compareAtPrice"],
            message: v.compareAtHigher,
          });
        }
      }
    });

  return z.object({
    categoryId: z.string().trim().min(1, v.required),
    audience: z.enum(["MEN", "WOMEN", "UNISEX"]),
    concentration: z.string().trim().min(2, v.required),
    nameEn: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    nameAr: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    subtitleEn: z.string().trim().optional(),
    subtitleAr: z.string().trim().optional(),
    descriptionEn: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
    descriptionAr: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
    images: z.array(z.string().trim().min(1)).min(1, v.minOneImage),
    variants: z.array(variantRowSchema).min(1, v.minOneVariant),
  });
}

export function createSiteSettingsFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    brandNameEn: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    brandNameAr: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    taglineEn: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    taglineAr: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    announcementEn: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    announcementAr: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    whatsappNumber: z
      .string()
      .trim()
      .regex(/^[0-9]{8,15}$/, v.whatsappDigits),
    instapayHandle: z.string().trim().min(3, v.minChars.replace("{min}", "3")),
    sarRate: z.coerce
      .number({ message: v.positiveNumber })
      .positive(v.positiveNumber),
    aedRate: z.coerce
      .number({ message: v.positiveNumber })
      .positive(v.positiveNumber),
    freeShippingMin: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    shippingEG: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    shippingSA: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    shippingAE: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    shippingKW: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    shippingQA: z.coerce
      .number({ message: v.nonNegativeNumber })
      .min(0, v.nonNegativeNumber),
    contactEmail: z
      .string()
      .trim()
      .refine(
        (val) => val.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        v.invalidEmail
      ),
    defaultLowStockThreshold: z.coerce
      .number({ message: v.nonNegativeNumber })
      .int(v.nonNegativeNumber)
      .min(0, v.nonNegativeNumber),
    branches: z.array(
      z.object({
        id: z.string().min(1),
        nameEn: z.string().trim().min(1, v.required),
        nameAr: z.string().trim().min(1, v.required),
        addressEn: z.string().trim().min(1, v.required),
        addressAr: z.string().trim().min(1, v.required),
      })
    ),
  });
}

export function createPublicReviewFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    customerName: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    rating: z.coerce.number().int().min(1, v.required).max(5, v.required),
    comment: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
  });
}

export function createAdminTestimonialFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    name: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    rating: z.coerce.number().int().min(1).max(5),
    commentAr: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
    commentEn: z.string().trim().optional(),
    sortOrder: z.coerce
      .number({ message: v.nonNegativeNumber })
      .int(v.nonNegativeNumber)
      .min(0, v.nonNegativeNumber),
  });
}

export function createAdminReviewFormSchema(locale: Locale) {
  const v = dictionary[locale].validation;
  return z.object({
    productId: z.string().trim().min(1, v.required),
    customerName: z.string().trim().min(2, v.minChars.replace("{min}", "2")),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(5, v.minChars.replace("{min}", "5")),
  });
}
