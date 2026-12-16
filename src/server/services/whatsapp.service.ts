import type { Locale, OrderDTO, PaymentMethodType, StoreSettingsDTO } from "@/types/store";

function formatPaymentLabel(method: PaymentMethodType, locale: Locale): string {
  const labels: Record<PaymentMethodType, { ar: string; en: string }> = {
    COD: { ar: "الدفع عند الاستلام", en: "Cash on Delivery (COD)" },
    INSTAPAY: { ar: "تحويل إنستا باي (InstaPay)", en: "InstaPay Transfer" },
    WHATSAPP: { ar: "تأكيد عبر واتساب", en: "WhatsApp Concierge" },
    CARD: { ar: "بطاقة بنكية", en: "Card" },
  };
  return labels[method]?.[locale] ?? method;
}

export function buildOrderWhatsappUrl(
  order: OrderDTO,
  settings: StoreSettingsDTO,
  locale: Locale = "en"
): string {
  const cleanPhone = settings.whatsappNumber.replace(/\D/g, "");
  const itemsLines = order.items
    .map(
      (item) =>
        `• ${item.productNameSnapshot} (${item.variantLabelSnapshot}) × ${item.quantity} — ${item.unitPrice * item.quantity} EGP`
    )
    .join("\n");

  const paymentText = formatPaymentLabel(order.paymentMethod, locale);
  const instapayLine =
    order.paymentMethod === "INSTAPAY"
      ? locale === "ar"
        ? `*حساب إنستا باي:* ${settings.instapayHandle}`
        : `*InstaPay IPA:* ${settings.instapayHandle}`
      : null;

  const message =
    locale === "ar"
      ? [
          `مرحباً ${settings.brandNameAr} ✦`,
          `أرغب في تأكيد طلبي رقم: *${order.orderNumber}*`,
          ``,
          `*المنتجات:*`,
          itemsLines,
          ``,
          `*الإجمالي:* ${order.total} ${order.currency}`,
          `*طريقة الدفع:* ${paymentText}`,
          ...(instapayLine ? [instapayLine] : []),
          `*العنوان:* ${order.city} — ${order.address}`,
          `*الاسم:* ${order.customerName}`,
          `*الهاتف:* ${order.customerPhone}`,
        ].join("\n")
      : [
          `Hello ${settings.brandNameEn} ✦`,
          `I would like to confirm my order *${order.orderNumber}*`,
          ``,
          `*Items:*`,
          itemsLines,
          ``,
          `*Total:* ${order.total} ${order.currency}`,
          `*Payment:* ${paymentText}`,
          ...(instapayLine ? [instapayLine] : []),
          `*Address:* ${order.city} — ${order.address}`,
          `*Customer:* ${order.customerName} (${order.customerPhone})`,
        ].join("\n");

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
