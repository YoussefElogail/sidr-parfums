import { z } from "zod";

export const createTestimonialSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  commentAr: z.string().trim().min(5, "Arabic description is required"),
  commentEn: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

export const publicProductReviewSchema = z.object({
  customerName: z.string().trim().min(2, "Name must be at least 2 characters"),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Review comment must be at least 5 characters").max(1000),
  imageUrl: z.string().trim().nullable().optional(),
});

export const adminCreateProductReviewSchema = z.object({
  productId: z.string().trim().min(1, "Product is required"),
  customerName: z.string().trim().min(2, "Customer name is required"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(5, "Comment is required").max(1000),
  imageUrl: z.string().trim().nullable().optional(),
  isVerified: z.boolean().default(true),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).default("APPROVED"),
});

export const adminUpdateProductReviewSchema = z.object({
  customerName: z.string().trim().min(2).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  comment: z.string().trim().min(5).max(1000).optional(),
  imageUrl: z.string().trim().nullable().optional(),
  isVerified: z.boolean().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});
