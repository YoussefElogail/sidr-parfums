import { z } from "zod";

export const createCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  nameAr: z.string().trim().min(2, "Arabic name is required"),
  nameEn: z.string().trim().min(2, "English name is required"),
  descriptionAr: z.string().trim().nullable().optional(),
  descriptionEn: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateCategorySchema = createCategorySchema.partial();
