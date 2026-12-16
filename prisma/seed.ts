import bcrypt from "bcryptjs";
import {
  Audience,
  DiscountType,
  OrderStatus,
  PaymentMethod,
  PrismaClient,
  ReviewStatus,
} from "@prisma/client";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONTACT_MESSAGES,
  DEFAULT_COUPONS,
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_PRODUCT_REVIEWS,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from "../src/config/store.defaults";

const prisma = new PrismaClient();

async function main() {
  const shouldReset = process.env.RESET_DEMO_DATA === "true";
  if (shouldReset) {
    console.log("RESET_DEMO_DATA=true -> Clearing catalog, orders, coupons, messages, testimonials, reviews...");
    await prisma.productReview.deleteMany();
    await prisma.testimonial.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.coupon.deleteMany();
    await prisma.contactMessage.deleteMany();
  }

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
      siteConfig: DEFAULT_STORE_SETTINGS.siteConfig as unknown as object,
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
      siteConfig: DEFAULT_STORE_SETTINGS.siteConfig as unknown as object,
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
        categoryId: prod.categoryId,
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
          lowStockThreshold: v.lowStockThreshold,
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
          lowStockThreshold: v.lowStockThreshold,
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

  for (const msg of DEFAULT_CONTACT_MESSAGES) {
    await prisma.contactMessage.upsert({
      where: { id: msg.id },
      update: {},
      create: {
        id: msg.id,
        name: msg.name,
        phone: msg.phone,
        email: msg.email,
        subject: msg.subject,
        message: msg.message,
        isRead: msg.isRead,
        createdAt: new Date(msg.createdAt),
      },
    });
  }

  for (const item of DEFAULT_TESTIMONIALS) {
    await prisma.testimonial.upsert({
      where: { id: item.id },
      update: {
        name: item.name,
        rating: item.rating,
        commentAr: item.commentAr,
        commentEn: item.commentEn,
        imageUrl: item.imageUrl,
        isActive: item.isActive,
        sortOrder: item.sortOrder,
      },
      create: {
        id: item.id,
        name: item.name,
        rating: item.rating,
        commentAr: item.commentAr,
        commentEn: item.commentEn,
        imageUrl: item.imageUrl,
        isActive: item.isActive,
        sortOrder: item.sortOrder,
        createdAt: new Date(item.createdAt),
      },
    });
  }

  for (const rev of DEFAULT_PRODUCT_REVIEWS) {
    await prisma.productReview.upsert({
      where: { id: rev.id },
      update: {
        customerName: rev.customerName,
        rating: rev.rating,
        comment: rev.comment,
        imageUrl: rev.imageUrl,
        isVerified: rev.isVerified,
        status: rev.status as ReviewStatus,
      },
      create: {
        id: rev.id,
        productId: rev.productId,
        customerName: rev.customerName,
        rating: rev.rating,
        comment: rev.comment,
        imageUrl: rev.imageUrl,
        isVerified: rev.isVerified,
        status: rev.status as ReviewStatus,
        createdAt: new Date(rev.createdAt),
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
