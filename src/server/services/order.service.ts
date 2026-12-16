import crypto from "node:crypto";
import { BadRequestError, NotFoundError } from "@/lib/http/errors";
import { getStoreRepository } from "@/server/repositories";
import type {
  CouponDTO,
  CurrencyCode,
  Locale,
  OrderQueryParams,
  OrderStatusType,
  PaymentMethodType,
} from "@/types/store";
import { couponService } from "./coupon.service";
import { resolvePaymentIntent } from "./payment.service";
import { calculateOrderTotalsEgp } from "./pricing.service";
import { buildOrderWhatsappUrl } from "./whatsapp.service";

function normalizePhoneTail(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-8);
}

function generateOrderNumber(): string {
  const rand = crypto.randomInt(10500, 99999);
  return `SDR-${rand}`;
}

export const orderService = {
  async createOrder(input: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    country: string;
    city: string;
    address: string;
    notes?: string;
    currency: CurrencyCode;
    locale: Locale;
    paymentMethod: PaymentMethodType;
    couponCode?: string;
    items: Array<{
      productId: string;
      variantId: string;
      quantity: number;
    }>;
  }) {
    const repo = getStoreRepository();
    const settings = await repo.getSettings();

    // Server-side item & price resolution (never trust client-sent prices)
    const resolvedItems: Array<{
      productId: string;
      variantId: string;
      productNameSnapshot: string;
      variantLabelSnapshot: string;
      imageSnapshot: string | null;
      unitPrice: number;
      quantity: number;
    }> = [];

    let subtotalEgp = 0;

    for (const reqItem of input.items) {
      const product = await repo.getProductById(reqItem.productId);
      if (!product || !product.isActive) {
        throw new BadRequestError("One or more selected fragrances are unavailable");
      }

      const variant = product.variants.find((v) => v.id === reqItem.variantId);
      if (!variant) {
        throw new BadRequestError(
          `Selected size is invalid for ${product.nameEn}`
        );
      }

      if (variant.stockQty < reqItem.quantity) {
        throw new BadRequestError(
          `Insufficient stock for ${product.nameEn} (${variant.label})`
        );
      }

      subtotalEgp += variant.price * reqItem.quantity;
      resolvedItems.push({
        productId: product.id,
        variantId: variant.id,
        productNameSnapshot:
          input.locale === "ar" ? product.nameAr : product.nameEn,
        variantLabelSnapshot: variant.label,
        imageSnapshot: product.images[0] ?? null,
        unitPrice: variant.price,
        quantity: reqItem.quantity,
      });
    }

    let validCoupon: CouponDTO | null = null;
    if (input.couponCode && input.couponCode.trim().length > 0) {
      const validated = await couponService.validateCoupon({
        code: input.couponCode,
        subtotalEgp,
        currency: input.currency,
      });
      validCoupon = validated.coupon;
    }

    const totals = calculateOrderTotalsEgp({
      subtotalEgp,
      items: resolvedItems.map((i) => ({
        unitPriceEgp: i.unitPrice,
        quantity: i.quantity,
      })),
      country: input.country,
      coupon: validCoupon,
      settings,
    });

    const order = await repo.createOrderWithStockDecrement({
      orderNumber: generateOrderNumber(),
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail || null,
      country: input.country,
      city: input.city,
      address: input.address,
      notes: input.notes ?? null,
      currency: input.currency,
      paymentMethod: input.paymentMethod,
      subtotal: totals.subtotalEgp,
      shippingFee: totals.shippingFeeEgp,
      discountAmount: totals.discountEgp,
      total: totals.totalEgp,
      couponCode: validCoupon ? validCoupon.code : null,
      items: resolvedItems,
    });

    const whatsappUrl = buildOrderWhatsappUrl(order, settings, input.locale);
    const payment = resolvePaymentIntent({
      order,
      settings,
      paymentMethod: input.paymentMethod,
      locale: input.locale,
    });

    return {
      order,
      whatsappUrl,
      payment,
    };
  },

  async trackOrder(orderNumber: string, phone: string) {
    const repo = getStoreRepository();
    const order = await repo.findOrderByNumber(orderNumber);

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    const expectedTail = normalizePhoneTail(order.customerPhone);
    const providedTail = normalizePhoneTail(phone);

    if (!expectedTail || expectedTail !== providedTail) {
      throw new NotFoundError("Order not found with matching phone number");
    }

    const settings = await repo.getSettings();
    const whatsappUrl = buildOrderWhatsappUrl(order, settings, "en");

    return { order, whatsappUrl };
  },

  async listOrders(params: OrderQueryParams) {
    const repo = getStoreRepository();
    return repo.listOrders(params);
  },

  async updateOrderStatus(id: string, status: OrderStatusType) {
    const repo = getStoreRepository();
    return repo.updateOrderStatus(id, status);
  },
};
