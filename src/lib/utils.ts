import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode, CurrencyRates, Locale } from "@/types/store";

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
