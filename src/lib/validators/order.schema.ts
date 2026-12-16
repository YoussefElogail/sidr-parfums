import { z } from "zod";

/**
 * Supports Egypt (+20), Saudi Arabia (+966), UAE (+971), Kuwait (+965), Qatar (+974),
 * or local mobile digits (e.g. 010xxxxxxxx, 05xxxxxxxx) normalized cleanly.
 */
const phoneRegex = /^\+?[0-9\s-]{8,18}$/;

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(1),
  variantId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required").max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(phoneRegex, "Valid Egypt or Gulf phone number is required"),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  country: z.string().trim().min(2).max(5).toUpperCase().default("EG"),
  city: z.string().trim().min(2, "City is required").max(100),
  address: z.string().trim().min(5, "Street address is required").max(400),
  notes: z.string().trim().max(500).optional(),
  currency: z.enum(["EGP", "SAR", "AED"]).default("EGP"),
  locale: z.enum(["ar", "en"]).default("en"),
  paymentMethod: z.enum(["COD", "INSTAPAY", "WHATSAPP"]).default("COD"),
  couponCode: z.string().trim().toUpperCase().optional().or(z.literal("")),
  items: z.array(orderItemInputSchema).min(1, "Order must include at least one item"),
});

export const trackOrderQuerySchema = z.object({
  orderNumber: z.string().trim().min(4, "Order number is required").toUpperCase(),
  phone: z.string().trim().min(6, "Phone number is required"),
});

export const adminOrderQuerySchema = z.object({
  status: z
    .enum(["NEW", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"])
    .optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["NEW", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
