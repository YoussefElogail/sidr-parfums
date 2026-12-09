import type { OrderDTO, PaymentMethodType, StoreSettingsDTO } from "@/types/store";
import { buildOrderWhatsappUrl } from "./whatsapp.service";

export interface PaymentIntentResult {
  provider: "cod" | "whatsapp" | "paymob_stub" | "moyasar_stub";
  status: "confirmed" | "pending_redirect";
  redirectUrl: string | null;
  instructions: string;
}

/**
 * Payment adapter designed for clean regional gateway plug-in:
 * - COD & WHATSAPP work out of the box
 * - CARD includes ready extension hooks for Paymob (Egypt) & Moyasar/Tabby (GCC)
 */
export function resolvePaymentIntent(params: {
  order: OrderDTO;
  settings: StoreSettingsDTO;
  paymentMethod: PaymentMethodType;
  locale: "ar" | "en";
}): PaymentIntentResult {
  const { order, settings, paymentMethod, locale } = params;

  if (paymentMethod === "WHATSAPP") {
    return {
      provider: "whatsapp",
      status: "pending_redirect",
      redirectUrl: buildOrderWhatsappUrl(order, settings, locale),
      instructions:
        locale === "ar"
          ? "سيتم تأكيد الطلب مباشرة عبر محادثة واتساب."
          : "Complete confirmation directly with our WhatsApp concierge.",
    };
  }

  if (paymentMethod === "CARD") {
    const isEgypt = order.country === "EG";
    return {
      provider: isEgypt ? "paymob_stub" : "moyasar_stub",
      status: "confirmed",
      redirectUrl: null,
      instructions: isEgypt
        ? "Demo card payment authorized (Paymob integration hook ready)."
        : "Demo card payment authorized (Moyasar/Tabby integration hook ready).",
    };
  }

  return {
    provider: "cod",
    status: "confirmed",
    redirectUrl: null,
    instructions:
      locale === "ar"
        ? "الدفع نقداً أو بالبطاقة عند استلام الشحنة."
        : "Pay in cash or via portable POS upon courier arrival.",
  };
}
