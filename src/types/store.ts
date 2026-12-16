export type CurrencyCode = "EGP" | "SAR" | "AED";
export type Locale = "ar" | "en";
export type AudienceType = "MEN" | "WOMEN" | "UNISEX";
export type DiscountType = "PERCENT" | "FIXED";
export type PaymentMethodType = "COD" | "INSTAPAY" | "WHATSAPP" | "CARD";
export type OrderStatusType =
  | "NEW"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type ReviewStatusType = "PENDING" | "APPROVED" | "REJECTED";
export type SeasonType = "SPRING" | "SUMMER" | "AUTUMN" | "WINTER";
export type TimeOfDayType = "DAY" | "NIGHT";

export interface ThemeTokens {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  border: string;
  mutedText: string;
}

export interface CurrencyRates {
  EGP: number;
  SAR: number;
  AED: number;
}

export interface ShippingFeesByCountry {
  EG: number;
  SA: number;
  AE: number;
  KW: number;
  QA: number;
  [countryCode: string]: number;
}

export interface StoreBranch {
  id: string;
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  phone?: string;
  mapUrl?: string;
}

export interface SiteSocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
}

export interface EnabledPaymentsConfig {
  COD: boolean;
  INSTAPAY: boolean;
  WHATSAPP: boolean;
}

export interface Buy2Get1OfferConfig {
  enabled: boolean;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export interface SiteConfig {
  enabledCurrencies: CurrencyCode[];
  enabledLocales: Locale[];
  defaultLocale: Locale;
  contactPhone: string;
  contactEmail: string;
  workingHoursAr: string;
  workingHoursEn: string;
  branches: StoreBranch[];
  socialLinks: SiteSocialLinks;
  enabledPayments: EnabledPaymentsConfig;
  vodafoneCashNumber?: string;
  metaPixelId?: string;
  googleAnalyticsId?: string;
  defaultLowStockThreshold: number;
  buy2Get1Offer?: Buy2Get1OfferConfig;
}

export interface StoreSettingsDTO {
  id: string;
  brandNameAr: string;
  brandNameEn: string;
  taglineAr: string;
  taglineEn: string;
  logoUrl: string | null;
  themeTokens: ThemeTokens;
  defaultCurrency: CurrencyCode;
  currencyRates: CurrencyRates;
  whatsappNumber: string;
  instapayHandle: string;
  shippingFees: ShippingFeesByCountry;
  freeShippingMin: number;
  announcementAr: string;
  announcementEn: string;
  siteConfig: SiteConfig;
  updatedAt: string;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  sortOrder: number;
  productCount?: number;
}

export interface FragrancePyramidAttributes {
  topNotesAr?: string[];
  topNotesEn?: string[];
  heartNotesAr?: string[];
  heartNotesEn?: string[];
  baseNotesAr?: string[];
  baseNotesEn?: string[];
  taglineAr?: string;
  taglineEn?: string;
  inspiredBy?: string;
  accordsAr?: string[];
  accordsEn?: string[];
  seasons?: SeasonType[];
  timeOfDay?: TimeOfDayType[];
  occasionsAr?: string[];
  occasionsEn?: string[];
  moodAr?: string[];
  moodEn?: string[];
  longevityHours?: number;
  longevityLabelAr?: string;
  longevityLabelEn?: string;
  sillageScore?: number;
  sillageLabelAr?: string;
  sillageLabelEn?: string;
  rating?: number;
  reviewCount?: number;
  [key: string]: unknown;
}

export interface TestimonialDTO {
  id: string;
  name: string;
  rating: number;
  commentAr: string;
  commentEn: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ProductReviewDTO {
  id: string;
  productId: string;
  productNameAr?: string;
  productNameEn?: string;
  productSlug?: string;
  customerName: string;
  rating: number;
  comment: string;
  imageUrl: string | null;
  isVerified: boolean;
  status: ReviewStatusType;
  createdAt: string;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  label: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stockQty: number;
  lowStockThreshold: number;
  sortOrder: number;
}

export interface ProductDTO {
  id: string;
  categoryId: string;
  categorySlug?: string;
  categoryNameAr?: string;
  categoryNameEn?: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  concentration: string;
  badge: string | null;
  audience: AudienceType;
  attributes: FragrancePyramidAttributes;
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  soldCount?: number;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariantDTO[];
}

export interface CouponDTO {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface OrderItemDTO {
  id: string;
  orderId: string;
  productId: string | null;
  variantId: string | null;
  productNameSnapshot: string;
  variantLabelSnapshot: string;
  imageSnapshot: string | null;
  unitPrice: number;
  quantity: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  country: string;
  city: string;
  address: string;
  notes: string | null;
  currency: CurrencyCode;
  paymentMethod: PaymentMethodType;
  status: OrderStatusType;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  couponCode: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
}

export interface ContactMessageDTO {
  id: string;
  name: string;
  phone: string | null;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  createdAt: string;
}

export interface ProductQueryParams {
  category?: string;
  audience?: AudienceType;
  note?: string;
  offers?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  featured?: boolean;
  includeInactive?: boolean;
  sort?: "featured" | "best-sellers" | "price-asc" | "price-desc" | "newest";
  page?: number;
  limit?: number;
}

export interface OrderQueryParams {
  status?: OrderStatusType;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AnalyticsDTO {
  totalRevenueEgp: number;
  totalOrders: number;
  newOrdersCount: number;
  averageOrderValueEgp: number;
  conversionRate: number;
  unreadMessagesCount?: number;
  pendingReviewsCount?: number;
  lowStockVariants: Array<{
    productId: string;
    productNameEn: string;
    productNameAr: string;
    variantId: string;
    label: string;
    sku: string;
    stockQty: number;
    lowStockThreshold: number;
  }>;
  topProducts: Array<{
    productId: string | null;
    name: string;
    unitsSold: number;
    revenueEgp: number;
    imageUrl: string | null;
  }>;
  recentOrders: OrderDTO[];
}
