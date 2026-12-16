import bcrypt from "bcryptjs";
import { PrismaClient, Audience, DiscountType, PaymentMethod, OrderStatus } from "@prisma/client";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
} from "../src/config/store.defaults";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@sidrparfums.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "SidrAdmin2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      name: "Sidr Atelier Owner",
      passwordHash,
      role: "owner",
    },
  });

  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {
      brandNameAr: DEFAULT_STORE_SETTINGS.brandNameAr,
      brandNameEn: DEFAULT_STORE_SETTINGS.brandNameEn,
      taglineAr: DEFAULT_STORE_SETTINGS.taglineAr,
      taglineEn: DEFAULT_STORE_SETTINGS.taglineEn,
      themeTokens: DEFAULT_STORE_SETTINGS.themeTokens as unknown as object,
      defaultCurrency: DEFAULT_STORE_SETTINGS.defaultCurrency,
      currencyRates: DEFAULT_STORE_SETTINGS.currencyRates as unknown as object,
      whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
      instapayHandle: DEFAULT_STORE_SETTINGS.instapayHandle,
      shippingFees: DEFAULT_STORE_SETTINGS.shippingFees as unknown as object,
      freeShippingMin: DEFAULT_STORE_SETTINGS.freeShippingMin,
      announcementAr: DEFAULT_STORE_SETTINGS.announcementAr,
      announcementEn: DEFAULT_STORE_SETTINGS.announcementEn,
    },
    create: {
      id: "default",
      brandNameAr: DEFAULT_STORE_SETTINGS.brandNameAr,
      brandNameEn: DEFAULT_STORE_SETTINGS.brandNameEn,
      taglineAr: DEFAULT_STORE_SETTINGS.taglineAr,
      taglineEn: DEFAULT_STORE_SETTINGS.taglineEn,
      logoUrl: DEFAULT_STORE_SETTINGS.logoUrl,
      themeTokens: DEFAULT_STORE_SETTINGS.themeTokens as unknown as object,
      defaultCurrency: DEFAULT_STORE_SETTINGS.defaultCurrency,
      currencyRates: DEFAULT_STORE_SETTINGS.currencyRates as unknown as object,
      whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
      instapayHandle: DEFAULT_STORE_SETTINGS.instapayHandle,
      shippingFees: DEFAULT_STORE_SETTINGS.shippingFees as unknown as object,
      freeShippingMin: DEFAULT_STORE_SETTINGS.freeShippingMin,
      announcementAr: DEFAULT_STORE_SETTINGS.announcementAr,
      announcementEn: DEFAULT_STORE_SETTINGS.announcementEn,
    },
  });

  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameAr: cat.nameAr,
        nameEn: cat.nameEn,
        descriptionAr: cat.descriptionAr,
        descriptionEn: cat.descriptionEn,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: {
        id: cat.id,
        slug: cat.slug,
        nameAr: cat.nameAr,
        nameEn: cat.nameEn,
        descriptionAr: cat.descriptionAr,
        descriptionEn: cat.descriptionEn,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
    });
  }

  for (const prod of DEFAULT_PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        nameAr: prod.nameAr,
        nameEn: prod.nameEn,
        subtitleAr: prod.subtitleAr,
        subtitleEn: prod.subtitleEn,
        descriptionAr: prod.descriptionAr,
        descriptionEn: prod.descriptionEn,
        concentration: prod.concentration,
        badge: prod.badge,
        audience: prod.audience as Audience,
        attributes: prod.attributes as unknown as object,
        images: prod.images,
        isFeatured: prod.isFeatured,
        isActive: prod.isActive,
      },
      create: {
        id: prod.id,
        categoryId: prod.categoryId,
        slug: prod.slug,
        nameAr: prod.nameAr,
        nameEn: prod.nameEn,
        subtitleAr: prod.subtitleAr,
        subtitleEn: prod.subtitleEn,
        descriptionAr: prod.descriptionAr,
        descriptionEn: prod.descriptionEn,
        concentration: prod.concentration,
        badge: prod.badge,
        audience: prod.audience as Audience,
        attributes: prod.attributes as unknown as object,
        images: prod.images,
        isFeatured: prod.isFeatured,
        isActive: prod.isActive,
      },
    });

    for (const v of prod.variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          label: v.label,
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          stockQty: v.stockQty,
          sortOrder: v.sortOrder,
        },
        create: {
          id: v.id,
          productId: prod.id,
          label: v.label,
          sku: v.sku,
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          stockQty: v.stockQty,
          sortOrder: v.sortOrder,
        },
      });
    }
  }

  for (const c of DEFAULT_COUPONS) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {
        discountType: c.discountType as DiscountType,
        discountValue: c.discountValue,
        minOrderAmount: c.minOrderAmount,
        maxUses: c.maxUses,
        isActive: c.isActive,
      },
      create: {
        id: c.id,
        code: c.code,
        discountType: c.discountType as DiscountType,
        discountValue: c.discountValue,
        minOrderAmount: c.minOrderAmount,
        maxUses: c.maxUses,
        usedCount: c.usedCount,
        expiresAt: c.expiresAt ? new Date(c.expiresAt) : null,
        isActive: c.isActive,
      },
    });
  }

  for (const ord of DEFAULT_ORDERS) {
    await prisma.order.upsert({
      where: { orderNumber: ord.orderNumber },
      update: {
        paymentMethod: ord.paymentMethod as PaymentMethod,
      },
      create: {
        id: ord.id,
        orderNumber: ord.orderNumber,
        customerName: ord.customerName,
        customerPhone: ord.customerPhone,
        customerEmail: ord.customerEmail,
        country: ord.country,
        city: ord.city,
        address: ord.address,
        notes: ord.notes,
        currency: ord.currency,
        paymentMethod: ord.paymentMethod as PaymentMethod,
        status: ord.status as OrderStatus,
        subtotal: ord.subtotal,
        shippingFee: ord.shippingFee,
        discountAmount: ord.discountAmount,
        total: ord.total,
        couponCode: ord.couponCode,
        createdAt: new Date(ord.createdAt),
        items: {
          create: ord.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            variantId: item.variantId,
            productNameSnapshot: item.productNameSnapshot,
            variantLabelSnapshot: item.variantLabelSnapshot,
            imageSnapshot: item.imageSnapshot,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
          })),
        },
      },
    });
  }

  console.log("Seed completed successfully for SIDR PARFUMS.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
