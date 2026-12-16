import type { OrderDTO, PaymentMethodType, StoreSettingsDTO } from "@/types/store";
import { buildOrderWhatsappUrl } from "./whatsapp.service";

export interface PaymentIntentResult {
  provider: "cod" | "instapay" | "whatsapp" | "paymob_stub" | "moyasar_stub";
  status: "confirmed" | "pending_redirect";
  redirectUrl: string | null;
  instructions: string;
}

/**
 * Payment adapter tailored for Egypt & GCC stores:
 * - COD: Cash or portable POS on delivery
 * - INSTAPAY: Instant bank/wallet transfer via configurable IPA handle + WhatsApp receipt
 * - WHATSAPP: Concierge-assisted order confirmation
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

  if (paymentMethod === "INSTAPAY") {
    return {
      provider: "instapay",
      status: "pending_redirect",
      redirectUrl: buildOrderWhatsappUrl(order, settings, locale),
      instructions:
        locale === "ar"
          ? `يرجى التحويل عبر إنستا باي إلى ${settings.instapayHandle} وإرسال صورة التحويل عبر واتساب مع رقم الطلب.`
          : `Transfer via InstaPay to ${settings.instapayHandle} and share the confirmation screenshot via WhatsApp with your order number.`,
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
