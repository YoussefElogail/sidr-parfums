import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { env } from "@/config/env";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONTACT_MESSAGES,
  DEFAULT_COUPONS,
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_PRODUCT_REVIEWS,
  DEFAULT_SITE_CONFIG,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from "@/config/store.defaults";
import { BadRequestError, ConflictError, NotFoundError } from "@/lib/http/errors";
import type {
  AdminUserRecord,
  CategoryDTO,
  ContactMessageDTO,
  CouponDTO,
  OrderDTO,
  OrderQueryParams,
  OrderStatusType,
  ProductDTO,
  ProductQueryParams,
  ProductReviewDTO,
  ReviewStatusType,
  SiteConfig,
  StoreSettingsDTO,
  TestimonialDTO,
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

interface DemoDatabaseState {
  settings: StoreSettingsDTO;
  categories: CategoryDTO[];
  products: ProductDTO[];
  coupons: CouponDTO[];
  orders: OrderDTO[];
  messages: ContactMessageDTO[];
  testimonials: TestimonialDTO[];
  reviews: ProductReviewDTO[];
  admins: AdminUserRecord[];
}

const DEMO_DB_PATH = path.join(process.cwd(), "data", "demo-db.json");

const globalForDemoDb = globalThis as unknown as {
  demoDbMemory?: DemoDatabaseState;
  demoWriteChain?: Promise<void>;
};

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

function createInitialState(): DemoDatabaseState {
  return {
    settings: structuredClone(DEFAULT_STORE_SETTINGS),
    categories: structuredClone(DEFAULT_CATEGORIES),
    products: structuredClone(DEFAULT_PRODUCTS),
    coupons: structuredClone(DEFAULT_COUPONS),
    orders: structuredClone(DEFAULT_ORDERS),
    messages: structuredClone(DEFAULT_CONTACT_MESSAGES),
    testimonials: structuredClone(DEFAULT_TESTIMONIALS),
    reviews: structuredClone(DEFAULT_PRODUCT_REVIEWS),
    admins: [
      {
        id: "admin-default",
        email: env.adminEmail.toLowerCase(),
        name: "Sidr Atelier Owner",
        passwordHash: bcrypt.hashSync(env.adminPassword, 10),
        role: "owner",
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

function loadState(): DemoDatabaseState {
  if (globalForDemoDb.demoDbMemory) {
    return globalForDemoDb.demoDbMemory;
  }

  try {
    if (fs.existsSync(DEMO_DB_PATH)) {
      const raw = fs.readFileSync(DEMO_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as DemoDatabaseState;
      if (!Array.isArray(parsed.messages)) {
        parsed.messages = structuredClone(DEFAULT_CONTACT_MESSAGES);
      }
      if (!Array.isArray(parsed.testimonials)) {
        parsed.testimonials = structuredClone(DEFAULT_TESTIMONIALS);
      }
      if (!Array.isArray(parsed.reviews)) {
        parsed.reviews = structuredClone(DEFAULT_PRODUCT_REVIEWS);
      }
      globalForDemoDb.demoDbMemory = parsed;
      return parsed;
    }
  } catch {
    // Fallback to fresh initial state
  }

  const initial = createInitialState();
  globalForDemoDb.demoDbMemory = initial;
  persistStateSync(initial);
  return initial;
}

function persistStateSync(state: DemoDatabaseState): void {
  globalForDemoDb.demoDbMemory = state;
  try {
    const dir = path.dirname(DEMO_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Read-only filesystem (e.g. serverless runtime): memory cache remains active
  }
}

async function withSerializedWrite<T>(
  mutator: (state: DemoDatabaseState) => T | Promise<T>
): Promise<T> {
  const prev = globalForDemoDb.demoWriteChain ?? Promise.resolve();
  let result!: T;

  const next = prev.then(async () => {
    const state = loadState();
    result = await mutator(state);
    persistStateSync(state);
  });

  globalForDemoDb.demoWriteChain = next.catch(() => {});
  await next;
  return result;
}

function getDefaultPrice(product: ProductDTO): number {
  return product.variants[0]?.price ?? 0;
}

function collectProductNotes(product: ProductDTO): string[] {
  const attrs = product.attributes;
  const arrays = [
    attrs.topNotesEn,
    attrs.heartNotesEn,
    attrs.baseNotesEn,
    attrs.topNotesAr,
    attrs.heartNotesAr,
    attrs.baseNotesAr,
  ];
  return arrays
    .flatMap((arr) => (Array.isArray(arr) ? arr : []))
    .map((n) => String(n).toLowerCase());
}

export class DemoStoreRepository implements StoreRepository {
  async getSettings(): Promise<StoreSettingsDTO> {
    const settings = loadState().settings;
    return structuredClone({
      ...settings,
      logoUrl: settings.logoUrl ?? DEFAULT_STORE_SETTINGS.logoUrl,
      instapayHandle:
        settings.instapayHandle ?? DEFAULT_STORE_SETTINGS.instapayHandle,
      siteConfig: mergeSiteConfig(settings.siteConfig),
    });
  }

  async updateSettings(
    data: Partial<StoreSettingsDTO>
  ): Promise<StoreSettingsDTO> {
    return withSerializedWrite((state) => {
      state.settings = {
        ...state.settings,
        ...data,
        themeTokens: data.themeTokens
          ? { ...state.settings.themeTokens, ...data.themeTokens }
          : state.settings.themeTokens,
        currencyRates: data.currencyRates
          ? { ...state.settings.currencyRates, ...data.currencyRates }
          : state.settings.currencyRates,
        shippingFees: data.shippingFees
          ? { ...state.settings.shippingFees, ...data.shippingFees }
          : state.settings.shippingFees,
        siteConfig: data.siteConfig
          ? mergeSiteConfig({ ...state.settings.siteConfig, ...data.siteConfig })
          : mergeSiteConfig(state.settings.siteConfig),
        updatedAt: new Date().toISOString(),
      };
      return structuredClone(state.settings);
    });
  }

  async listCategories(): Promise<CategoryDTO[]> {
    const state = loadState();
    return structuredClone(
      [...state.categories]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => ({
          ...c,
          productCount: state.products.filter((p) => p.categoryId === c.id)
            .length,
        }))
    );
  }

  async createCategory(data: CreateCategoryData): Promise<CategoryDTO> {
    return withSerializedWrite((state) => {
      if (state.categories.some((c) => c.slug === data.slug)) {
        throw new ConflictError(`Category slug "${data.slug}" already exists`);
      }
      const cat: CategoryDTO = {
        id: `cat-${crypto.randomUUID().slice(0, 8)}`,
        slug: data.slug,
        nameAr: data.nameAr,
        nameEn: data.nameEn,
        descriptionAr: data.descriptionAr ?? null,
        descriptionEn: data.descriptionEn ?? null,
        imageUrl: data.imageUrl ?? null,
        sortOrder: data.sortOrder,
        productCount: 0,
      };
      state.categories.push(cat);
      return structuredClone(cat);
    });
  }

  async updateCategory(
    id: string,
    data: UpdateCategoryData
  ): Promise<CategoryDTO> {
    return withSerializedWrite((state) => {
      const idx = state.categories.findIndex((c) => c.id === id);
      if (idx === -1) {
        throw new NotFoundError("Category not found");
      }
      const current = state.categories[idx];
      if (
        data.slug &&
        data.slug !== current.slug &&
        state.categories.some((c) => c.slug === data.slug && c.id !== id)
      ) {
        throw new ConflictError(`Category slug "${data.slug}" already exists`);
      }
      const updated: CategoryDTO = {
        ...current,
        ...data,
      };
      state.categories[idx] = updated;

      // Sync category metadata on products
      for (let i = 0; i < state.products.length; i++) {
        if (state.products[i].categoryId === id) {
          state.products[i] = {
            ...state.products[i],
            categorySlug: updated.slug,
            categoryNameAr: updated.nameAr,
            categoryNameEn: updated.nameEn,
          };
        }
      }

      return structuredClone({
        ...updated,
        productCount: state.products.filter((p) => p.categoryId === id).length,
      });
    });
  }

  async deleteCategory(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      if (state.products.some((p) => p.categoryId === id)) {
        throw new BadRequestError(
          "Cannot delete category while fragrances are assigned to it"
        );
      }
      const idx = state.categories.findIndex((c) => c.id === id);
      if (idx === -1) {
        throw new NotFoundError("Category not found");
      }
      state.categories.splice(idx, 1);
    });
  }

  private getSoldMap(state: DemoDatabaseState): Map<string, number> {
    const map = new Map<string, number>();
    for (const order of state.orders) {
      if (order.status === "CANCELLED") continue;
      for (const item of order.items) {
        if (!item.productId) continue;
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
      }
    }
    return map;
  }

  async listProducts(
    params: ProductQueryParams
  ): Promise<PaginatedResult<ProductDTO>> {
    const state = loadState();
    const soldMap = this.getSoldMap(state);

    let list = state.products
      .filter((p) => (params.includeInactive ? true : p.isActive))
      .map((p) => ({
        ...p,
        soldCount: soldMap.get(p.id) ?? 0,
      }));

    if (params.category && params.category !== "all") {
      const cat = params.category.toLowerCase();
      list = list.filter(
        (p) =>
          p.categoryId === params.category ||
          p.categorySlug?.toLowerCase() === cat
      );
    }

    if (params.audience) {
      list = list.filter((p) => p.audience === params.audience);
    }

    if (params.offers) {
      list = list.filter((p) =>
        p.variants.some(
          (v) => v.compareAtPrice !== null && v.compareAtPrice > v.price
        )
      );
    }

    if (params.featured !== undefined) {
      list = list.filter((p) => p.isFeatured === params.featured);
    }

    if (params.note) {
      const targetNote = params.note.toLowerCase();
      list = list.filter((p) =>
        collectProductNotes(p).some((n) => n.includes(targetNote))
      );
    }

    if (params.minPrice !== undefined) {
      list = list.filter((p) => getDefaultPrice(p) >= params.minPrice!);
    }

    if (params.maxPrice !== undefined) {
      list = list.filter((p) => getDefaultPrice(p) <= params.maxPrice!);
    }

    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.nameEn.toLowerCase().includes(q) ||
          p.nameAr.toLowerCase().includes(q) ||
          p.subtitleEn.toLowerCase().includes(q) ||
          p.subtitleAr.toLowerCase().includes(q) ||
          collectProductNotes(p).some((n) => n.includes(q))
      );
    }

    switch (params.sort) {
      case "price-asc":
        list = [...list].sort(
          (a, b) => getDefaultPrice(a) - getDefaultPrice(b)
        );
        break;
      case "price-desc":
        list = [...list].sort(
          (a, b) => getDefaultPrice(b) - getDefaultPrice(a)
        );
        break;
      case "newest":
        list = [...list].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "best-sellers":
        list = [...list].sort((a, b) => {
          const soldDiff = (b.soldCount ?? 0) - (a.soldCount ?? 0);
          if (soldDiff !== 0) return soldDiff;
          const featDiff = Number(b.isFeatured) - Number(a.isFeatured);
          if (featDiff !== 0) return featDiff;
          const aScore = a.badge === "Best Seller" ? 1 : 0;
          const bScore = b.badge === "Best Seller" ? 1 : 0;
          return bScore - aScore;
        });
        break;
      case "featured":
      default:
        list = [...list].sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
        );
        break;
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const total = list.length;
    const start = (page - 1) * limit;
    const items = structuredClone(list.slice(start, start + limit));

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getProductBySlug(slug: string): Promise<ProductDTO | null> {
    const state = loadState();
    const product = state.products.find((p) => p.slug === slug && p.isActive);
    if (!product) return null;
    const soldMap = this.getSoldMap(state);
    return structuredClone({ ...product, soldCount: soldMap.get(product.id) ?? 0 });
  }

  async getProductById(id: string): Promise<ProductDTO | null> {
    const state = loadState();
    const product = state.products.find((p) => p.id === id);
    return product ? structuredClone(product) : null;
  }

  async createProduct(data: CreateProductData): Promise<ProductDTO> {
    return withSerializedWrite((state) => {
      if (state.products.some((p) => p.slug === data.slug)) {
        throw new ConflictError(`Product slug "${data.slug}" already exists`);
      }

      const category = state.categories.find((c) => c.id === data.categoryId);
      if (!category) {
        throw new BadRequestError("Selected category does not exist");
      }

      const productId = `prod-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();

      const existingSkus = new Set(
        state.products.flatMap((p) => p.variants.map((v) => v.sku))
      );
      for (const v of data.variants) {
        if (existingSkus.has(v.sku)) {
          throw new ConflictError(`Variant SKU "${v.sku}" already exists`);
        }
      }

      const product: ProductDTO = {
        id: productId,
        categoryId: category.id,
        categorySlug: category.slug,
        categoryNameAr: category.nameAr,
        categoryNameEn: category.nameEn,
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
        attributes: data.attributes,
        images: data.images,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        createdAt: now,
        updatedAt: now,
        variants: data.variants.map((v, idx) => ({
          id: `var-${crypto.randomUUID().slice(0, 8)}`,
          productId,
          label: v.label,
          sku: v.sku,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold ?? 5,
          sortOrder: v.sortOrder ?? idx + 1,
        })),
      };

      state.products.unshift(product);
      return structuredClone(product);
    });
  }

  async updateProduct(
    id: string,
    data: UpdateProductData
  ): Promise<ProductDTO> {
    return withSerializedWrite((state) => {
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        throw new NotFoundError("Product not found");
      }

      const current = state.products[idx];
      if (data.slug && data.slug !== current.slug) {
        if (state.products.some((p) => p.slug === data.slug && p.id !== id)) {
          throw new ConflictError(`Product slug "${data.slug}" already exists`);
        }
      }

      let categoryMeta = {
        categoryId: current.categoryId,
        categorySlug: current.categorySlug,
        categoryNameAr: current.categoryNameAr,
        categoryNameEn: current.categoryNameEn,
      };
      if (data.categoryId) {
        const category = state.categories.find((c) => c.id === data.categoryId);
        if (!category) {
          throw new BadRequestError("Selected category does not exist");
        }
        categoryMeta = {
          categoryId: category.id,
          categorySlug: category.slug,
          categoryNameAr: category.nameAr,
          categoryNameEn: category.nameEn,
        };
      }

      const updated: ProductDTO = {
        ...current,
        ...data,
        ...categoryMeta,
        variants: data.variants
          ? data.variants.map((v, i) => ({
              id: `var-${crypto.randomUUID().slice(0, 8)}`,
              productId: current.id,
              label: v.label,
              sku: v.sku,
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? null,
              stockQty: v.stockQty,
              lowStockThreshold: v.lowStockThreshold ?? 5,
              sortOrder: v.sortOrder ?? i + 1,
            }))
          : current.variants,
        updatedAt: new Date().toISOString(),
      };

      state.products[idx] = updated;
      return structuredClone(updated);
    });
  }

  async deleteProduct(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        throw new NotFoundError("Product not found");
      }
      state.products.splice(idx, 1);
    });
  }

  async listCoupons(): Promise<CouponDTO[]> {
    const state = loadState();
    return structuredClone(
      [...state.coupons].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    );
  }

  async getCouponByCode(code: string): Promise<CouponDTO | null> {
    const state = loadState();
    const coupon = state.coupons.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    );
    return coupon ? structuredClone(coupon) : null;
  }

  async createCoupon(data: CreateCouponData): Promise<CouponDTO> {
    return withSerializedWrite((state) => {
      const normalizedCode = data.code.toUpperCase();
      if (state.coupons.some((c) => c.code === normalizedCode)) {
        throw new ConflictError(`Coupon code "${normalizedCode}" already exists`);
      }

      const coupon: CouponDTO = {
        id: `coup-${crypto.randomUUID().slice(0, 8)}`,
        code: normalizedCode,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderAmount: data.minOrderAmount,
        maxUses: data.maxUses ?? null,
        usedCount: 0,
        expiresAt: data.expiresAt ?? null,
        isActive: data.isActive,
        createdAt: new Date().toISOString(),
      };

      state.coupons.unshift(coupon);
      return structuredClone(coupon);
    });
  }

  async updateCoupon(id: string, data: UpdateCouponData): Promise<CouponDTO> {
    return withSerializedWrite((state) => {
      const idx = state.coupons.findIndex((c) => c.id === id);
      if (idx === -1) {
        throw new NotFoundError("Coupon not found");
      }

      const current = state.coupons[idx];
      const nextCode = data.code ? data.code.toUpperCase() : current.code;
      if (
        nextCode !== current.code &&
        state.coupons.some((c) => c.code === nextCode && c.id !== id)
      ) {
        throw new ConflictError(`Coupon code "${nextCode}" already exists`);
      }

      const updated: CouponDTO = {
        ...current,
        ...data,
        code: nextCode,
      };
      state.coupons[idx] = updated;
      return structuredClone(updated);
    });
  }

  async deleteCoupon(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      const idx = state.coupons.findIndex((c) => c.id === id);
      if (idx === -1) {
        throw new NotFoundError("Coupon not found");
      }
      state.coupons.splice(idx, 1);
    });
  }

  async createOrderWithStockDecrement(
    input: CreateOrderRecordInput
  ): Promise<OrderDTO> {
    return withSerializedWrite((state) => {
      for (const item of input.items) {
        const product = state.products.find((p) => p.id === item.productId);
        if (!product) {
          throw new BadRequestError(`Product not found: ${item.productNameSnapshot}`);
        }
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new BadRequestError(`Variant not found for ${product.nameEn}`);
        }
        if (variant.stockQty < item.quantity) {
          throw new BadRequestError(
            `Insufficient stock for ${product.nameEn} (${variant.label}). Available: ${variant.stockQty}`
          );
        }
      }

      for (const item of input.items) {
        const product = state.products.find((p) => p.id === item.productId)!;
        const variant = product.variants.find((v) => v.id === item.variantId)!;
        variant.stockQty -= item.quantity;
      }

      if (input.couponCode) {
        const coupon = state.coupons.find(
          (c) => c.code.toUpperCase() === input.couponCode!.toUpperCase()
        );
        if (coupon) {
          coupon.usedCount += 1;
        }
      }

      const now = new Date().toISOString();
      const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
      const order: OrderDTO = {
        id: orderId,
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
        createdAt: now,
        updatedAt: now,
        items: input.items.map((item) => ({
          id: `oi-${crypto.randomUUID().slice(0, 8)}`,
          orderId,
          productId: item.productId,
          variantId: item.variantId,
          productNameSnapshot: item.productNameSnapshot,
          variantLabelSnapshot: item.variantLabelSnapshot,
          imageSnapshot: item.imageSnapshot,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        })),
      };

      state.orders.unshift(order);
      return structuredClone(order);
    });
  }

  async listOrders(
    params: OrderQueryParams
  ): Promise<PaginatedResult<OrderDTO>> {
    const state = loadState();
    let list = [...state.orders];

    if (params.status) {
      list = list.filter((o) => o.status === params.status);
    }

    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
      );
    }

    list.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const page = params.page ?? 1;
    const limit = params.limit ?? 25;
    const total = list.length;
    const start = (page - 1) * limit;

    return {
      items: structuredClone(list.slice(start, start + limit)),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getOrderById(id: string): Promise<OrderDTO | null> {
    const state = loadState();
    const order = state.orders.find((o) => o.id === id);
    return order ? structuredClone(order) : null;
  }

  async findOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
    const state = loadState();
    const normalized = orderNumber.trim().toUpperCase();
    const order = state.orders.find(
      (o) => o.orderNumber.toUpperCase() === normalized
    );
    return order ? structuredClone(order) : null;
  }

  async updateOrderStatus(
    id: string,
    status: OrderStatusType
  ): Promise<OrderDTO> {
    return withSerializedWrite((state) => {
      const idx = state.orders.findIndex((o) => o.id === id);
      if (idx === -1) {
        throw new NotFoundError("Order not found");
      }
      state.orders[idx] = {
        ...state.orders[idx],
        status,
        updatedAt: new Date().toISOString(),
      };
      return structuredClone(state.orders[idx]);
    });
  }

  async createContactMessage(
    input: CreateContactMessageInput
  ): Promise<ContactMessageDTO> {
    return withSerializedWrite((state) => {
      const msg: ContactMessageDTO = {
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        name: input.name,
        phone: input.phone || null,
        email: input.email,
        subject: input.subject || null,
        message: input.message,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      state.messages.unshift(msg);
      return structuredClone(msg);
    });
  }

  async listContactMessages(): Promise<ContactMessageDTO[]> {
    const state = loadState();
    return structuredClone(
      [...state.messages].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    );
  }

  async markContactMessageRead(
    id: string,
    isRead: boolean
  ): Promise<ContactMessageDTO> {
    return withSerializedWrite((state) => {
      const idx = state.messages.findIndex((m) => m.id === id);
      if (idx === -1) {
        throw new NotFoundError("Message not found");
      }
      state.messages[idx] = { ...state.messages[idx], isRead };
      return structuredClone(state.messages[idx]);
    });
  }

  async deleteContactMessage(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      const idx = state.messages.findIndex((m) => m.id === id);
      if (idx === -1) {
        throw new NotFoundError("Message not found");
      }
      state.messages.splice(idx, 1);
    });
  }

  async listTestimonials(activeOnly = false): Promise<TestimonialDTO[]> {
    const state = loadState();
    const list = activeOnly
      ? state.testimonials.filter((t) => t.isActive)
      : state.testimonials;
    return structuredClone(
      [...list].sort((a, b) => a.sortOrder - b.sortOrder)
    );
  }

  async createTestimonial(data: CreateTestimonialData): Promise<TestimonialDTO> {
    return withSerializedWrite((state) => {
      const item: TestimonialDTO = {
        id: `test-${crypto.randomUUID().slice(0, 8)}`,
        name: data.name,
        rating: data.rating,
        commentAr: data.commentAr,
        commentEn: data.commentEn ?? null,
        imageUrl: data.imageUrl ?? null,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
        createdAt: new Date().toISOString(),
      };
      state.testimonials.unshift(item);
      return structuredClone(item);
    });
  }

  async updateTestimonial(
    id: string,
    data: UpdateTestimonialData
  ): Promise<TestimonialDTO> {
    return withSerializedWrite((state) => {
      const idx = state.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) {
        throw new NotFoundError("Testimonial not found");
      }
      state.testimonials[idx] = {
        ...state.testimonials[idx],
        ...data,
      };
      return structuredClone(state.testimonials[idx]);
    });
  }

  async deleteTestimonial(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      const idx = state.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) {
        throw new NotFoundError("Testimonial not found");
      }
      state.testimonials.splice(idx, 1);
    });
  }

  async listProductReviews(params?: {
    productId?: string;
    status?: ReviewStatusType;
  }): Promise<ProductReviewDTO[]> {
    const state = loadState();
    const productMap = new Map(state.products.map((p) => [p.id, p]));
    let list = state.reviews;
    if (params?.productId) {
      list = list.filter((r) => r.productId === params.productId);
    }
    if (params?.status) {
      list = list.filter((r) => r.status === params.status);
    }
    return structuredClone(
      [...list]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .map((r) => {
          const p = productMap.get(r.productId);
          return {
            ...r,
            productNameAr: p?.nameAr ?? r.productNameAr,
            productNameEn: p?.nameEn ?? r.productNameEn,
            productSlug: p?.slug ?? r.productSlug,
          };
        })
    );
  }

  async createProductReview(
    data: CreateProductReviewData
  ): Promise<ProductReviewDTO> {
    return withSerializedWrite((state) => {
      const p = state.products.find((prod) => prod.id === data.productId);
      const rev: ProductReviewDTO = {
        id: `rev-${crypto.randomUUID().slice(0, 8)}`,
        productId: data.productId,
        productNameAr: p?.nameAr,
        productNameEn: p?.nameEn,
        productSlug: p?.slug,
        customerName: data.customerName,
        rating: data.rating,
        comment: data.comment,
        imageUrl: data.imageUrl ?? null,
        isVerified: data.isVerified,
        status: data.status,
        createdAt: new Date().toISOString(),
      };
      state.reviews.unshift(rev);
      return structuredClone(rev);
    });
  }

  async updateProductReview(
    id: string,
    data: UpdateProductReviewData
  ): Promise<ProductReviewDTO> {
    return withSerializedWrite((state) => {
      const idx = state.reviews.findIndex((r) => r.id === id);
      if (idx === -1) {
        throw new NotFoundError("Product review not found");
      }
      state.reviews[idx] = {
        ...state.reviews[idx],
        ...data,
      };
      return structuredClone(state.reviews[idx]);
    });
  }

  async deleteProductReview(id: string): Promise<void> {
    await withSerializedWrite((state) => {
      const idx = state.reviews.findIndex((r) => r.id === id);
      if (idx === -1) {
        throw new NotFoundError("Product review not found");
      }
      state.reviews.splice(idx, 1);
    });
  }

  async countPendingReviews(): Promise<number> {
    const state = loadState();
    return state.reviews.filter((r) => r.status === "PENDING").length;
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const state = loadState();
    const admin = state.admins.find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
    return admin ? structuredClone(admin) : null;
  }
}
