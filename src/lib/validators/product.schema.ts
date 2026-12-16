import { z } from "zod";

export const productQuerySchema = z.object({
  category: z.string().trim().optional(),
  audience: z.enum(["MEN", "WOMEN", "UNISEX"]).optional(),
  note: z.string().trim().optional(),
  offers: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  search: z.string().trim().optional(),
  featured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z
    .enum(["featured", "best-sellers", "price-asc", "price-desc", "newest"])
    .default("featured"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Variant label is required"),
  sku: z.string().trim().min(2, "SKU is required").toUpperCase(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z.coerce.number().positive().nullable().optional(),
  stockQty: z.coerce.number().int().min(0, "Stock cannot be negative"),
  lowStockThreshold: z.coerce.number().int().min(0).max(500).default(5),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const createProductSchema = z.object({
  categoryId: z.string().trim().min(1, "Category is required"),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  nameAr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  subtitleAr: z.string().trim().min(2),
  subtitleEn: z.string().trim().min(2),
  descriptionAr: z.string().trim().min(5),
  descriptionEn: z.string().trim().min(5),
  concentration: z.string().trim().min(2).default("Extrait de Parfum"),
  badge: z.string().trim().nullable().optional(),
  audience: z.enum(["MEN", "WOMEN", "UNISEX"]).default("UNISEX"),
  attributes: z.record(z.unknown()).default({}),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image URL is required"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  variants: z.array(variantInputSchema).min(1, "At least one variant is required"),
});

export const updateProductSchema = createProductSchema.partial();
