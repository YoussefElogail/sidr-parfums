import type { Locale, OrderDTO, StoreSettingsDTO } from "@/types/store";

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
          `*طريقة الدفع:* ${order.paymentMethod}`,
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
          `*Payment:* ${order.paymentMethod}`,
          `*Address:* ${order.city} — ${order.address}`,
          `*Customer:* ${order.customerName} (${order.customerPhone})`,
        ].join("\n");

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
