import type {
  AdminUserRecord,
  CategoryDTO,
  ContactMessageDTO,
  CouponDTO,
  OrderDTO,
  OrderQueryParams,
  OrderStatusType,
  PaymentMethodType,
  ProductDTO,
  ProductQueryParams,
  StoreSettingsDTO,
} from "@/types/store";

export interface CreateProductData {
  categoryId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  concentration: string;
  badge?: string | null;
  audience: "MEN" | "WOMEN" | "UNISEX";
  attributes: Record<string, unknown>;
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  variants: Array<{
    label: string;
    sku: string;
    price: number;
    compareAtPrice?: number | null;
    stockQty: number;
    lowStockThreshold?: number;
    sortOrder: number;
  }>;
}

export type UpdateProductData = Partial<CreateProductData>;

export interface CreateCategoryData {
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
}

export type UpdateCategoryData = Partial<CreateCategoryData>;

export interface CreateCouponData {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxUses?: number | null;
  expiresAt?: string | null;
  isActive: boolean;
}

export type UpdateCouponData = Partial<CreateCouponData>;

export interface CreateOrderRecordInput {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  country: string;
  city: string;
  address: string;
  notes: string | null;
  currency: "EGP" | "SAR" | "AED";
  paymentMethod: PaymentMethodType;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  couponCode: string | null;
  items: Array<{
    productId: string;
    variantId: string;
    productNameSnapshot: string;
    variantLabelSnapshot: string;
    imageSnapshot: string | null;
    unitPrice: number;
    quantity: number;
  }>;
}

export interface CreateContactMessageInput {
  name: string;
  phone?: string;
  email: string;
  subject?: string;
  message: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StoreRepository {
  // Store Settings
  getSettings(): Promise<StoreSettingsDTO>;
  updateSettings(data: Partial<StoreSettingsDTO>): Promise<StoreSettingsDTO>;

  // Categories
  listCategories(): Promise<CategoryDTO[]>;
  createCategory(data: CreateCategoryData): Promise<CategoryDTO>;
  updateCategory(id: string, data: UpdateCategoryData): Promise<CategoryDTO>;
  deleteCategory(id: string): Promise<void>;

  // Products
  listProducts(params: ProductQueryParams): Promise<PaginatedResult<ProductDTO>>;
  getProductBySlug(slug: string): Promise<ProductDTO | null>;
  getProductById(id: string): Promise<ProductDTO | null>;
  createProduct(data: CreateProductData): Promise<ProductDTO>;
  updateProduct(id: string, data: UpdateProductData): Promise<ProductDTO>;
  deleteProduct(id: string): Promise<void>;

  // Coupons
  listCoupons(): Promise<CouponDTO[]>;
  getCouponByCode(code: string): Promise<CouponDTO | null>;
  createCoupon(data: CreateCouponData): Promise<CouponDTO>;
  updateCoupon(id: string, data: UpdateCouponData): Promise<CouponDTO>;
  deleteCoupon(id: string): Promise<void>;

  // Orders
  createOrderWithStockDecrement(input: CreateOrderRecordInput): Promise<OrderDTO>;
  listOrders(params: OrderQueryParams): Promise<PaginatedResult<OrderDTO>>;
  getOrderById(id: string): Promise<OrderDTO | null>;
  findOrderByNumber(orderNumber: string): Promise<OrderDTO | null>;
  updateOrderStatus(id: string, status: OrderStatusType): Promise<OrderDTO>;

  // Contact Messages
  createContactMessage(input: CreateContactMessageInput): Promise<ContactMessageDTO>;
  listContactMessages(): Promise<ContactMessageDTO[]>;
  markContactMessageRead(id: string, isRead: boolean): Promise<ContactMessageDTO>;
  deleteContactMessage(id: string): Promise<void>;

  // Admin Users
  findAdminByEmail(email: string): Promise<AdminUserRecord | null>;
}
