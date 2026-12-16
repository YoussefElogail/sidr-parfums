import type { Prisma } from "@prisma/client";
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_STORE_SETTINGS,
} from "@/config/store.defaults";
import { BadRequestError, NotFoundError } from "@/lib/http/errors";
import { getPrismaClient } from "@/lib/prisma";
import type {
  AdminUserRecord,
  CategoryDTO,
  ContactMessageDTO,
  CouponDTO,
  CurrencyCode,
  CurrencyRates,
  FragrancePyramidAttributes,
  OrderDTO,
  OrderQueryParams,
  OrderStatusType,
  ProductDTO,
  ProductQueryParams,
  ProductReviewDTO,
  ReviewStatusType,
  ShippingFeesByCountry,
  SiteConfig,
  StoreSettingsDTO,
  TestimonialDTO,
  ThemeTokens,
} from "@/types/store";
import type {
  CreateCategoryData,
  CreateContactMessageInput,
  CreateCouponData,
  CreateOrderRecordInput,
  CreateProductData,
  CreateProductReviewData,
  CreateTestimonialData,
  PaginatedResult,
  StoreRepository,
  UpdateCategoryData,
  UpdateCouponData,
  UpdateProductData,
  UpdateProductReviewData,
  UpdateTestimonialData,
} from "./store.repository";

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: { category: true; variants: true };
}>;

type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: true };
}>;

function mergeSiteConfig(raw: unknown): SiteConfig {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<SiteConfig>;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...input,
    enabledCurrencies:
      input.enabledCurrencies && input.enabledCurrencies.length > 0
        ? input.enabledCurrencies
        : DEFAULT_SITE_CONFIG.enabledCurrencies,
    enabledLocales:
      input.enabledLocales && input.enabledLocales.length > 0
        ? input.enabledLocales
        : DEFAULT_SITE_CONFIG.enabledLocales,
    branches: Array.isArray(input.branches)
      ? input.branches
      : DEFAULT_SITE_CONFIG.branches,
    socialLinks: {
      ...DEFAULT_SITE_CONFIG.socialLinks,
      ...(input.socialLinks ?? {}),
    },
    enabledPayments: {
      ...DEFAULT_SITE_CONFIG.enabledPayments,
      ...(input.enabledPayments ?? {}),
    },
    buy2Get1Offer: {
      ...(DEFAULT_SITE_CONFIG.buy2Get1Offer ?? {
        enabled: true,
        titleAr: "اشترِ ٢ واحصل على ١ هدية",
        titleEn: "Buy 2 Get 1 Free",
        subtitleAr:
          "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً.",
        subtitleEn:
          "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically.",
      }),
      ...(input.buy2Get1Offer ?? {}),
    },
  };
}

function mapProduct(
  row: ProductWithRelations,
  soldCount = 0
): ProductDTO {
  return {
    id: row.id,
    categoryId: row.categoryId,
    categorySlug: row.category.slug,
    categoryNameAr: row.category.nameAr,
    categoryNameEn: row.category.nameEn,
    slug: row.slug,
    nameAr: row.nameAr,
    nameEn: row.nameEn,
    subtitleAr: row.subtitleAr,
    subtitleEn: row.subtitleEn,
    descriptionAr: row.descriptionAr,
    descriptionEn: row.descriptionEn,
    concentration: row.concentration,
    badge: row.badge,
    audience: row.audience,
    attributes: (row.attributes ?? {}) as FragrancePyramidAttributes,
    images: row.images,
    isFeatured: row.isFeatured,
    isActive: row.isActive,
    soldCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    variants: [...row.variants]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((v) => ({
        id: v.id,
        productId: v.productId,
        label: v.label,
        sku: v.sku,
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stockQty: v.stockQty,
        lowStockThreshold: v.lowStockThreshold ?? 5,
        sortOrder: v.sortOrder,
      })),
  };
}

function mapOrder(row: OrderWithItems): OrderDTO {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    country: row.country,
    city: row.city,
    address: row.address,
    notes: row.notes,
    currency: (row.currency as CurrencyCode) ?? "EGP",
    paymentMethod: row.paymentMethod,
    status: row.status,
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shippingFee),
    discountAmount: Number(row.discountAmount),
    total: Number(row.total),
    couponCode: row.couponCode,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    items: row.items.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      productId: item.productId,
      variantId: item.variantId,
      productNameSnapshot: item.productNameSnapshot,
      variantLabelSnapshot: item.variantLabelSnapshot,
      imageSnapshot: item.imageSnapshot,
      unitPrice: Number(item.unitPrice),
      quantity: item.quantity,
    })),
  };
}

function mapCoupon(row: {
  id: string;
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: Prisma.Decimal;
  minOrderAmount: Prisma.Decimal;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt: Date;
}): CouponDTO {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discountType,
    discountValue: Number(row.discountValue),
    minOrderAmount: Number(row.minOrderAmount),
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapContactMessage(row: {
  id: string;
  name: string;
  phone: string | null;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: Date;
}): ContactMessageDTO {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: row.isRead,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapTestimonial(row: {
  id: string;
  name: string;
  rating: number;
  commentAr: string;
  commentEn: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
}): TestimonialDTO {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    commentAr: row.commentAr,
    commentEn: row.commentEn,
    imageUrl: row.imageUrl,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapProductReview(row: {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  imageUrl: string | null;
  isVerified: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: Date;
  product?: { nameAr: string; nameEn: string; slug: string } | null;
}): ProductReviewDTO {
  return {
    id: row.id,
    productId: row.productId,
    productNameAr: row.product?.nameAr,
    productNameEn: row.product?.nameEn,
    productSlug: row.product?.slug,
    customerName: row.customerName,
    rating: row.rating,
    comment: row.comment,
    imageUrl: row.imageUrl,
    isVerified: row.isVerified,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

export class PrismaStoreRepository implements StoreRepository {
  private get db() {
    return getPrismaClient();
  }

  async getSettings(): Promise<StoreSettingsDTO> {
    const row = await this.db.storeSettings.findUnique({
      where: { id: "default" },
    });
    if (!row) {
      return structuredClone(DEFAULT_STORE_SETTINGS);
    }
    return {
      id: row.id,
      brandNameAr: row.brandNameAr,
      brandNameEn: row.brandNameEn,
      taglineAr: row.taglineAr,
      taglineEn: row.taglineEn,
      logoUrl: row.logoUrl ?? DEFAULT_STORE_SETTINGS.logoUrl,
      themeTokens: row.themeTokens as unknown as ThemeTokens,
      defaultCurrency: (row.defaultCurrency as CurrencyCode) ?? "EGP",
      currencyRates: row.currencyRates as unknown as CurrencyRates,
      whatsappNumber: row.whatsappNumber,
      instapayHandle: row.instapayHandle ?? DEFAULT_STORE_SETTINGS.instapayHandle,
      shippingFees: row.shippingFees as unknown as ShippingFeesByCountry,
      freeShippingMin: Number(row.freeShippingMin),
      announcementAr: row.announcementAr,
      announcementEn: row.announcementEn,
      siteConfig: mergeSiteConfig(row.siteConfig),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async updateSettings(
    data: Partial<StoreSettingsDTO>
  ): Promise<StoreSettingsDTO> {
    const current = await this.getSettings();
    const merged: StoreSettingsDTO = {
      ...current,
      ...data,
      themeTokens: data.themeTokens
        ? { ...current.themeTokens, ...data.themeTokens }
        : current.themeTokens,
      currencyRates: data.currencyRates
        ? { ...current.currencyRates, ...data.currencyRates }
        : current.currencyRates,
      shippingFees: data.shippingFees
        ? { ...current.shippingFees, ...data.shippingFees }
        : current.shippingFees,
      siteConfig: data.siteConfig
        ? mergeSiteConfig({ ...current.siteConfig, ...data.siteConfig })
        : current.siteConfig,
    };

    const row = await this.db.storeSettings.upsert({
      where: { id: "default" },
      update: {
        brandNameAr: merged.brandNameAr,
        brandNameEn: merged.brandNameEn,
        taglineAr: merged.taglineAr,
        taglineEn: merged.taglineEn,
        logoUrl: merged.logoUrl,
        themeTokens: merged.themeTokens as unknown as Prisma.InputJsonValue,
        defaultCurrency: merged.defaultCurrency,
        currencyRates: merged.currencyRates as unknown as Prisma.InputJsonValue,
        whatsappNumber: merged.whatsappNumber,
        instapayHandle: merged.instapayHandle,
        shippingFees: merged.shippingFees as unknown as Prisma.InputJsonValue,
        freeShippingMin: merged.freeShippingMin,
        announcementAr: merged.announcementAr,
        announcementEn: merged.announcementEn,
        siteConfig: merged.siteConfig as unknown as Prisma.InputJsonValue,
      },
      create: {
        id: "default",
        brandNameAr: merged.brandNameAr,
        brandNameEn: merged.brandNameEn,
        taglineAr: merged.taglineAr,
        taglineEn: merged.taglineEn,
        logoUrl: merged.logoUrl,
        themeTokens: merged.themeTokens as unknown as Prisma.InputJsonValue,
        defaultCurrency: merged.defaultCurrency,
        currencyRates: merged.currencyRates as unknown as Prisma.InputJsonValue,
        whatsappNumber: merged.whatsappNumber,
        instapayHandle: merged.instapayHandle,
        shippingFees: merged.shippingFees as unknown as Prisma.InputJsonValue,
        freeShippingMin: merged.freeShippingMin,
        announcementAr: merged.announcementAr,
        announcementEn: merged.announcementEn,
        siteConfig: merged.siteConfig as unknown as Prisma.InputJsonValue,
      },
    });

    return {
      ...merged,
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async listCategories(): Promise<CategoryDTO[]> {
    const rows = await this.db.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      nameAr: r.nameAr,
      nameEn: r.nameEn,
      descriptionAr: r.descriptionAr,
      descriptionEn: r.descriptionEn,
      imageUrl: r.imageUrl,
      sortOrder: r.sortOrder,
      productCount: r._count.products,
    }));
  }

  async createCategory(data: CreateCategoryData): Promise<CategoryDTO> {
    const row = await this.db.category.create({
      data: {
        slug: data.slug,
        nameAr: data.nameAr,
        nameEn: data.nameEn,
        descriptionAr: data.descriptionAr ?? null,
        descriptionEn: data.descriptionEn ?? null,
        imageUrl: data.imageUrl ?? null,
        sortOrder: data.sortOrder,
      },
      include: { _count: { select: { products: true } } },
    });
    return {
      id: row.id,
      slug: row.slug,
      nameAr: row.nameAr,
      nameEn: row.nameEn,
      descriptionAr: row.descriptionAr,
      descriptionEn: row.descriptionEn,
      imageUrl: row.imageUrl,
      sortOrder: row.sortOrder,
      productCount: row._count.products,
    };
  }

  async updateCategory(
    id: string,
    data: UpdateCategoryData
  ): Promise<CategoryDTO> {
    try {
      const row = await this.db.category.update({
        where: { id },
        data: {
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.nameAr !== undefined ? { nameAr: data.nameAr } : {}),
          ...(data.nameEn !== undefined ? { nameEn: data.nameEn } : {}),
          ...(data.descriptionAr !== undefined
            ? { descriptionAr: data.descriptionAr }
            : {}),
          ...(data.descriptionEn !== undefined
            ? { descriptionEn: data.descriptionEn }
            : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        },
        include: { _count: { select: { products: true } } },
      });
      return {
        id: row.id,
        slug: row.slug,
        nameAr: row.nameAr,
        nameEn: row.nameEn,
        descriptionAr: row.descriptionAr,
        descriptionEn: row.descriptionEn,
        imageUrl: row.imageUrl,
        sortOrder: row.sortOrder,
        productCount: row._count.products,
      };
    } catch {
      throw new NotFoundError("Category not found");
    }
  }

  async deleteCategory(id: string): Promise<void> {
    const count = await this.db.product.count({ where: { categoryId: id } });
    if (count > 0) {
      throw new BadRequestError(
        "Cannot delete category while fragrances are assigned to it"
      );
    }
    await this.db.category.delete({ where: { id } });
  }

  private async getSoldCountsByProduct(): Promise<Map<string, number>> {
    const rows = await this.db.orderItem.findMany({
      where: {
        productId: { not: null },
        order: { status: { not: "CANCELLED" } },
      },
      select: { productId: true, quantity: true },
    });
    const map = new Map<string, number>();
    for (const r of rows) {
      if (!r.productId) continue;
      map.set(r.productId, (map.get(r.productId) ?? 0) + r.quantity);
    }
    return map;
  }

  async listProducts(
    params: ProductQueryParams
  ): Promise<PaginatedResult<ProductDTO>> {
    const where: Prisma.ProductWhereInput = {
      ...(params.includeInactive ? {} : { isActive: true }),
      ...(params.audience ? { audience: params.audience } : {}),
      ...(params.featured !== undefined ? { isFeatured: params.featured } : {}),
      ...(params.category && params.category !== "all"
        ? {
            OR: [
              { categoryId: params.category },
              { category: { slug: params.category } },
            ],
          }
        : {}),
      ...(params.search
        ? {
            OR: [
              { nameEn: { contains: params.search, mode: "insensitive" } },
              { nameAr: { contains: params.search, mode: "insensitive" } },
              { subtitleEn: { contains: params.search, mode: "insensitive" } },
              { subtitleAr: { contains: params.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [rows, soldMap] = await Promise.all([
      this.db.product.findMany({
        where,
        include: { category: true, variants: true },
        orderBy:
          params.sort === "newest"
            ? { createdAt: "desc" }
            : { isFeatured: "desc" },
      }),
      this.getSoldCountsByProduct(),
    ]);

    let mapped = rows.map((r) => mapProduct(r, soldMap.get(r.id) ?? 0));

    if (params.offers) {
      mapped = mapped.filter((p) =>
        p.variants.some(
          (v) => v.compareAtPrice !== null && v.compareAtPrice > v.price
        )
      );
    }

    if (params.note) {
      const targetNote = params.note.toLowerCase();
      mapped = mapped.filter((p) => {
        const attrs = p.attributes;
        const allNotes = [
          ...(attrs.topNotesEn ?? []),
          ...(attrs.heartNotesEn ?? []),
          ...(attrs.baseNotesEn ?? []),
          ...(attrs.topNotesAr ?? []),
          ...(attrs.heartNotesAr ?? []),
          ...(attrs.baseNotesAr ?? []),
        ].map((n) => n.toLowerCase());
        return allNotes.some((n) => n.includes(targetNote));
      });
    }

    const getDefaultPrice = (p: ProductDTO) => p.variants[0]?.price ?? 0;

    if (params.minPrice !== undefined) {
      mapped = mapped.filter((p) => getDefaultPrice(p) >= params.minPrice!);
    }
    if (params.maxPrice !== undefined) {
      mapped = mapped.filter((p) => getDefaultPrice(p) <= params.maxPrice!);
    }

    if (params.sort === "price-asc") {
      mapped.sort((a, b) => getDefaultPrice(a) - getDefaultPrice(b));
    } else if (params.sort === "price-desc") {
      mapped.sort((a, b) => getDefaultPrice(b) - getDefaultPrice(a));
    } else if (params.sort === "best-sellers") {
      mapped.sort((a, b) => {
        const soldDiff = (b.soldCount ?? 0) - (a.soldCount ?? 0);
        if (soldDiff !== 0) return soldDiff;
        const featDiff = Number(b.isFeatured) - Number(a.isFeatured);
        if (featDiff !== 0) return featDiff;
        return (
          (b.badge === "Best Seller" ? 1 : 0) -
          (a.badge === "Best Seller" ? 1 : 0)
        );
      });
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const total = mapped.length;
    const start = (page - 1) * limit;

    return {
      items: mapped.slice(start, start + limit),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getProductBySlug(slug: string): Promise<ProductDTO | null> {
    const row = await this.db.product.findFirst({
      where: { slug, isActive: true },
      include: { category: true, variants: true },
    });
    if (!row) return null;
    const soldMap = await this.getSoldCountsByProduct();
    return mapProduct(row, soldMap.get(row.id) ?? 0);
  }

  async getProductById(id: string): Promise<ProductDTO | null> {
    const row = await this.db.product.findUnique({
      where: { id },
      include: { category: true, variants: true },
    });
    return row ? mapProduct(row) : null;
  }

  async createProduct(data: CreateProductData): Promise<ProductDTO> {
    const created = await this.db.product.create({
      data: {
        categoryId: data.categoryId,
        slug: data.slug,
        nameAr: data.nameAr,
        nameEn: data.nameEn,
        subtitleAr: data.subtitleAr,
        subtitleEn: data.subtitleEn,
        descriptionAr: data.descriptionAr,
        descriptionEn: data.descriptionEn,
        concentration: data.concentration,
        badge: data.badge ?? null,
        audience: data.audience,
        attributes: data.attributes as Prisma.InputJsonValue,
        images: data.images,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        variants: {
          create: data.variants.map((v, i) => ({
            label: v.label,
            sku: v.sku,
            price: v.price,
            compareAtPrice: v.compareAtPrice ?? null,
            stockQty: v.stockQty,
            lowStockThreshold: v.lowStockThreshold ?? 5,
            sortOrder: v.sortOrder ?? i + 1,
          })),
        },
      },
      include: { category: true, variants: true },
    });
    return mapProduct(created);
  }

  async updateProduct(
    id: string,
    data: UpdateProductData
  ): Promise<ProductDTO> {
    const updated = await this.db.$transaction(async (tx) => {
      if (data.variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
      }
      return tx.product.update({
        where: { id },
        data: {
          ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.nameAr !== undefined ? { nameAr: data.nameAr } : {}),
          ...(data.nameEn !== undefined ? { nameEn: data.nameEn } : {}),
          ...(data.subtitleAr !== undefined ? { subtitleAr: data.subtitleAr } : {}),
          ...(data.subtitleEn !== undefined ? { subtitleEn: data.subtitleEn } : {}),
          ...(data.descriptionAr !== undefined
            ? { descriptionAr: data.descriptionAr }
            : {}),
          ...(data.descriptionEn !== undefined
            ? { descriptionEn: data.descriptionEn }
            : {}),
          ...(data.concentration !== undefined
            ? { concentration: data.concentration }
            : {}),
          ...(data.badge !== undefined ? { badge: data.badge } : {}),
          ...(data.audience !== undefined ? { audience: data.audience } : {}),
          ...(data.attributes !== undefined
            ? { attributes: data.attributes as Prisma.InputJsonValue }
            : {}),
          ...(data.images !== undefined ? { images: data.images } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.variants
            ? {
                variants: {
                  create: data.variants.map((v, i) => ({
                    label: v.label,
                    sku: v.sku,
                    price: v.price,
                    compareAtPrice: v.compareAtPrice ?? null,
                    stockQty: v.stockQty,
                    lowStockThreshold: v.lowStockThreshold ?? 5,
                    sortOrder: v.sortOrder ?? i + 1,
                  })),
                },
              }
            : {}),
        },
        include: { category: true, variants: true },
      });
    });

    return mapProduct(updated);
  }

  async deleteProduct(id: string): Promise<void> {
    await this.db.product.delete({ where: { id } });
  }

  async listCoupons(): Promise<CouponDTO[]> {
    const rows = await this.db.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapCoupon);
  }

  async getCouponByCode(code: string): Promise<CouponDTO | null> {
    const row = await this.db.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });
    return row ? mapCoupon(row) : null;
  }

  async createCoupon(data: CreateCouponData): Promise<CouponDTO> {
    const row = await this.db.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderAmount: data.minOrderAmount,
        maxUses: data.maxUses ?? null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: data.isActive,
      },
    });
    return mapCoupon(row);
  }

  async updateCoupon(id: string, data: UpdateCouponData): Promise<CouponDTO> {
    const row = await this.db.coupon.update({
      where: { id },
      data: {
        ...(data.code !== undefined ? { code: data.code.toUpperCase() } : {}),
        ...(data.discountType !== undefined
          ? { discountType: data.discountType }
          : {}),
        ...(data.discountValue !== undefined
          ? { discountValue: data.discountValue }
          : {}),
        ...(data.minOrderAmount !== undefined
          ? { minOrderAmount: data.minOrderAmount }
          : {}),
        ...(data.maxUses !== undefined ? { maxUses: data.maxUses } : {}),
        ...(data.expiresAt !== undefined
          ? { expiresAt: data.expiresAt ? new Date(data.expiresAt) : null }
          : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    return mapCoupon(row);
  }

  async deleteCoupon(id: string): Promise<void> {
    await this.db.coupon.delete({ where: { id } });
  }

  async createOrderWithStockDecrement(
    input: CreateOrderRecordInput
  ): Promise<OrderDTO> {
    const created = await this.db.$transaction(async (tx) => {
      for (const item of input.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
        });
        if (!variant) {
          throw new BadRequestError(
            `Variant not found for ${item.productNameSnapshot}`
          );
        }
        if (variant.stockQty < item.quantity) {
          throw new BadRequestError(
            `Insufficient stock for ${item.productNameSnapshot} (${variant.label})`
          );
        }
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stockQty: { decrement: item.quantity } },
        });
      }

      if (input.couponCode) {
        await tx.coupon.updateMany({
          where: { code: input.couponCode.toUpperCase() },
          data: { usedCount: { increment: 1 } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber: input.orderNumber,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          country: input.country,
          city: input.city,
          address: input.address,
          notes: input.notes,
          currency: input.currency,
          paymentMethod: input.paymentMethod,
          status: "NEW",
          subtotal: input.subtotal,
          shippingFee: input.shippingFee,
          discountAmount: input.discountAmount,
          total: input.total,
          couponCode: input.couponCode,
          items: {
            create: input.items.map((item) => ({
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
        include: { items: true },
      });
    });

    return mapOrder(created);
  }

  async listOrders(
    params: OrderQueryParams
  ): Promise<PaginatedResult<OrderDTO>> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 25;

    const where: Prisma.OrderWhereInput = {
      ...(params.status ? { status: params.status } : {}),
      ...(params.search
        ? {
            OR: [
              { orderNumber: { contains: params.search, mode: "insensitive" } },
              { customerName: { contains: params.search, mode: "insensitive" } },
              { customerPhone: { contains: params.search, mode: "insensitive" } },
              { city: { contains: params.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.db.order.count({ where }),
      this.db.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items: rows.map(mapOrder),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getOrderById(id: string): Promise<OrderDTO | null> {
    const row = await this.db.order.findUnique({
      where: { id },
      include: { items: true },
    });
    return row ? mapOrder(row) : null;
  }

  async findOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
    const row = await this.db.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: { items: true },
    });
    return row ? mapOrder(row) : null;
  }

  async updateOrderStatus(
    id: string,
    status: OrderStatusType
  ): Promise<OrderDTO> {
    try {
      const row = await this.db.order.update({
        where: { id },
        data: { status },
        include: { items: true },
      });
      return mapOrder(row);
    } catch {
      throw new NotFoundError("Order not found");
    }
  }

  async createContactMessage(
    input: CreateContactMessageInput
  ): Promise<ContactMessageDTO> {
    const row = await this.db.contactMessage.create({
      data: {
        name: input.name,
        phone: input.phone || null,
        email: input.email,
        subject: input.subject || null,
        message: input.message,
      },
    });
    return mapContactMessage(row);
  }

  async listContactMessages(): Promise<ContactMessageDTO[]> {
    const rows = await this.db.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapContactMessage);
  }

  async markContactMessageRead(
    id: string,
    isRead: boolean
  ): Promise<ContactMessageDTO> {
    try {
      const row = await this.db.contactMessage.update({
        where: { id },
        data: { isRead },
      });
      return mapContactMessage(row);
    } catch {
      throw new NotFoundError("Message not found");
    }
  }

  async deleteContactMessage(id: string): Promise<void> {
    await this.db.contactMessage.delete({ where: { id } });
  }

  async listTestimonials(activeOnly = false): Promise<TestimonialDTO[]> {
    const rows = await this.db.testimonial.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(mapTestimonial);
  }

  async createTestimonial(data: CreateTestimonialData): Promise<TestimonialDTO> {
    const row = await this.db.testimonial.create({
      data: {
        name: data.name,
        rating: data.rating,
        commentAr: data.commentAr,
        commentEn: data.commentEn ?? null,
        imageUrl: data.imageUrl ?? null,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });
    return mapTestimonial(row);
  }

  async updateTestimonial(
    id: string,
    data: UpdateTestimonialData
  ): Promise<TestimonialDTO> {
    try {
      const row = await this.db.testimonial.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.rating !== undefined ? { rating: data.rating } : {}),
          ...(data.commentAr !== undefined ? { commentAr: data.commentAr } : {}),
          ...(data.commentEn !== undefined ? { commentEn: data.commentEn } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        },
      });
      return mapTestimonial(row);
    } catch {
      throw new NotFoundError("Testimonial not found");
    }
  }

  async deleteTestimonial(id: string): Promise<void> {
    try {
      await this.db.testimonial.delete({ where: { id } });
    } catch {
      throw new NotFoundError("Testimonial not found");
    }
  }

  async listProductReviews(params?: {
    productId?: string;
    status?: ReviewStatusType;
  }): Promise<ProductReviewDTO[]> {
    const rows = await this.db.productReview.findMany({
      where: {
        ...(params?.productId ? { productId: params.productId } : {}),
        ...(params?.status ? { status: params.status } : {}),
      },
      include: {
        product: { select: { nameAr: true, nameEn: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapProductReview);
  }

  async createProductReview(
    data: CreateProductReviewData
  ): Promise<ProductReviewDTO> {
    const row = await this.db.productReview.create({
      data: {
        productId: data.productId,
        customerName: data.customerName,
        rating: data.rating,
        comment: data.comment,
        imageUrl: data.imageUrl ?? null,
        isVerified: data.isVerified,
        status: data.status,
      },
      include: {
        product: { select: { nameAr: true, nameEn: true, slug: true } },
      },
    });
    return mapProductReview(row);
  }

  async updateProductReview(
    id: string,
    data: UpdateProductReviewData
  ): Promise<ProductReviewDTO> {
    try {
      const row = await this.db.productReview.update({
        where: { id },
        data: {
          ...(data.customerName !== undefined
            ? { customerName: data.customerName }
            : {}),
          ...(data.rating !== undefined ? { rating: data.rating } : {}),
          ...(data.comment !== undefined ? { comment: data.comment } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.isVerified !== undefined ? { isVerified: data.isVerified } : {}),
          ...(data.status !== undefined ? { status: data.status } : {}),
        },
        include: {
          product: { select: { nameAr: true, nameEn: true, slug: true } },
        },
      });
      return mapProductReview(row);
    } catch {
      throw new NotFoundError("Product review not found");
    }
  }

  async deleteProductReview(id: string): Promise<void> {
    try {
      await this.db.productReview.delete({ where: { id } });
    } catch {
      throw new NotFoundError("Product review not found");
    }
  }

  async countPendingReviews(): Promise<number> {
    return this.db.productReview.count({
      where: { status: "PENDING" },
    });
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const row = await this.db.adminUser.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.passwordHash,
      role: row.role,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
