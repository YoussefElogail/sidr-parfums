import type { Prisma } from "@prisma/client";
import { DEFAULT_STORE_SETTINGS } from "@/config/store.defaults";
import { BadRequestError, NotFoundError } from "@/lib/http/errors";
import { getPrismaClient } from "@/lib/prisma";
import type {
  AdminUserRecord,
  CategoryDTO,
  CouponDTO,
  CurrencyCode,
  CurrencyRates,
  FragrancePyramidAttributes,
  OrderDTO,
  OrderQueryParams,
  OrderStatusType,
  ProductDTO,
  ProductQueryParams,
  ShippingFeesByCountry,
  StoreSettingsDTO,
  ThemeTokens,
} from "@/types/store";
import type {
  CreateCouponData,
  CreateOrderRecordInput,
  CreateProductData,
  PaginatedResult,
  StoreRepository,
  UpdateCouponData,
  UpdateProductData,
} from "./store.repository";

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: { category: true; variants: true };
}>;

type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: true };
}>;

function mapProduct(row: ProductWithRelations): ProductDTO {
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
      logoUrl: row.logoUrl,
      themeTokens: row.themeTokens as unknown as ThemeTokens,
      defaultCurrency: (row.defaultCurrency as CurrencyCode) ?? "EGP",
      currencyRates: row.currencyRates as unknown as CurrencyRates,
      whatsappNumber: row.whatsappNumber,
      instapayHandle: row.instapayHandle ?? DEFAULT_STORE_SETTINGS.instapayHandle,
      shippingFees: row.shippingFees as unknown as ShippingFeesByCountry,
      freeShippingMin: Number(row.freeShippingMin),
      announcementAr: row.announcementAr,
      announcementEn: row.announcementEn,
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
    });
    return rows;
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

    const rows = await this.db.product.findMany({
      where,
      include: { category: true, variants: true },
      orderBy:
        params.sort === "newest"
          ? { createdAt: "desc" }
          : { isFeatured: "desc" },
    });

    let mapped = rows.map(mapProduct);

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
      mapped.sort(
        (a, b) =>
          (b.badge === "Best Seller" ? 1 : 0) -
          (a.badge === "Best Seller" ? 1 : 0)
      );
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
    return row ? mapProduct(row) : null;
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
