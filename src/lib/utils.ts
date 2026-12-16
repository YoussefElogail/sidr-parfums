import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  CurrencyCode,
  CurrencyRates,
  Locale,
  OrderStatusType,
  PaymentMethodType,
} from "@/types/store";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amountEgp: number,
  currency: CurrencyCode,
  rates: CurrencyRates,
  locale: Locale = "en"
): string {
  const rate = rates[currency] ?? 1;
  const converted = Math.round(amountEgp * rate);
  const formattedNumber = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-US"
  ).format(converted);

  const labels: Record<CurrencyCode, { en: string; ar: string }> = {
    EGP: { en: "EGP", ar: "ج.م" },
    SAR: { en: "SAR", ar: "ر.س" },
    AED: { en: "AED", ar: "د.إ" },
  };

  return `${formattedNumber} ${labels[currency][locale]}`;
}

function toArabicDigits(input: string): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return input.replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function localizeBadge(
  badge: string | null,
  locale: Locale
): string | null {
  if (!badge) return null;
  if (locale === "en") return badge;

  const map: Record<string, string> = {
    "Best Seller": "الأكثر مبيعاً",
    New: "جديد",
    Extrait: "خلاصة مركّزة",
    Limited: "إصدار محدود",
  };
  return map[badge] ?? badge;
}

export function localizeVariantLabel(label: string, locale: Locale): string {
  if (locale === "en") return label;

  const exactMap: Record<string, string> = {
    "30ml": "٣٠ مل",
    "50ml": "٥٠ مل",
    "55ml": "٥٥ مل",
    "100ml": "١٠٠ مل",
    "110ml": "١١٠ مل",
    "Discovery 5x5ml": "تجربة ٥×٥ مل",
    "6x2ml": "٦×٢ مل",
    "6x5ml": "٦×٥ مل",
    "6x10ml": "٦×١٠ مل",
  };
  if (exactMap[label]) return exactMap[label];

  return toArabicDigits(
    label
      .replace(/Discovery\s*/i, "تجربة ")
      .replace(/ml/gi, " مل")
      .replace(/x/gi, "×")
  );
}

export function localizeConcentration(
  concentration: string,
  locale: Locale
): string {
  if (locale === "en") return concentration;

  const map: Record<string, string> = {
    "Extrait de Parfum": "خلاصة عطر مركّزة",
    "Eau de Parfum": "أو دو بارفان",
    "Discovery Collection": "مجموعة الاستكشاف",
  };
  return map[concentration] ?? concentration;
}

export function localizePaymentMethod(
  method: PaymentMethodType,
  locale: Locale
): string {
  const map: Record<PaymentMethodType, { ar: string; en: string }> = {
    COD: { ar: "الدفع عند الاستلام", en: "Cash on Delivery (COD)" },
    INSTAPAY: { ar: "تحويل إنستا باي (InstaPay)", en: "InstaPay Transfer" },
    WHATSAPP: { ar: "تأكيد عبر واتساب", en: "Confirm via WhatsApp" },
    CARD: { ar: "بطاقة بنكية", en: "Card" },
  };
  return map[method]?.[locale] ?? method;
}

export function localizeOrderStatus(
  status: OrderStatusType,
  locale: Locale
): string {
  const map: Record<OrderStatusType, { ar: string; en: string }> = {
    NEW: { ar: "جديد", en: "NEW" },
    PREPARING: { ar: "قيد التجهيز", en: "PREPARING" },
    SHIPPED: { ar: "تم الشحن", en: "SHIPPED" },
    DELIVERED: { ar: "تم التوصيل", en: "DELIVERED" },
    CANCELLED: { ar: "ملغي", en: "CANCELLED" },
  };
  return map[status]?.[locale] ?? status;
}

export function getVariantDiscountPercent(
  price: number,
  compareAtPrice: number | null | undefined
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  const pct = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  return pct > 0 ? pct : null;
}

export function formatFragranceCount(count: number, locale: Locale): string {
  if (locale === "en") {
    return `${count} ${count === 1 ? "Fragrance" : "Fragrances"}`;
  }
  const arNum = toArabicDigits(String(count));
  if (count === 1) return "عطر واحد";
  if (count === 2) return "عطران";
  if (count >= 3 && count <= 10) return `${arNum} عطور`;
  return `${arNum} عطر`;
}
