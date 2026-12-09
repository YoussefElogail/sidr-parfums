"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Lock,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type { PaymentMethodType } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

const DIAL_CODES = [
  { code: "+20", country: "EG", label: "+20 (EG)" },
  { code: "+966", country: "SA", label: "+966 (KSA)" },
  { code: "+971", country: "AE", label: "+971 (UAE)" },
  { code: "+965", country: "KW", label: "+965 (KW)" },
  { code: "+974", country: "QA", label: "+974 (QA)" },
];

const COUNTRIES = [
  { code: "EG", en: "Egypt", ar: "مصر", defaultCity: "Cairo" },
  { code: "SA", en: "Saudi Arabia", ar: "المملكة العربية السعودية", defaultCity: "Riyadh" },
  { code: "AE", en: "United Arab Emirates", ar: "الإمارات العربية المتحدة", defaultCity: "Dubai" },
  { code: "KW", en: "Kuwait", ar: "الكويت", defaultCity: "Kuwait City" },
  { code: "QA", en: "Qatar", ar: "قطر", defaultCity: "Doha" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const cart = useStoreUI((s) => s.cart);
  const appliedPromoCode = useStoreUI((s) => s.appliedPromoCode);
  const appliedPromoDiscountEgp = useStoreUI((s) => s.appliedPromoDiscountEgp);
  const setAppliedPromo = useStoreUI((s) => s.setAppliedPromo);
  const clearCart = useStoreUI((s) => s.clearCart);

  const t = dictionary[locale];
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;

  const [customerName, setCustomerName] = React.useState("");
  const [dialCode, setDialCode] = React.useState("+20");
  const [phoneLocal, setPhoneLocal] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [country, setCountry] = React.useState("EG");
  const [city, setCity] = React.useState("Cairo");
  const [address, setAddress] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodType>("COD");
  const [promoInput, setPromoInput] = React.useState(appliedPromoCode ?? "");
  const [submitting, setSubmitting] = React.useState(false);

  const subtotalEgp = cart.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const discountEgp = Math.min(subtotalEgp, appliedPromoDiscountEgp);
  const netSubtotalEgp = Math.max(0, subtotalEgp - discountEgp);
  const shippingFeeEgp =
    netSubtotalEgp >= (settings.freeShippingMin || 2000)
      ? 0
      : settings.shippingFees[country] ?? settings.shippingFees.EG ?? 95;
  const totalEgp = netSubtotalEgp + shippingFeeEgp;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim() || subtotalEgp <= 0) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: promoInput.trim().toUpperCase(),
        subtotalEgp,
        currency,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? "Invalid promo code");
      setAppliedPromo(null, 0);
      return;
    }
    setAppliedPromo(json.data.coupon.code, json.data.discountEgp);
    toast.success(`${json.data.coupon.code} applied`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error(t.cart.emptyTitle);
      return;
    }

    setSubmitting(true);
    try {
      const fullPhone = `${dialCode}${phoneLocal.replace(/\D/g, "")}`;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone: fullPhone,
          customerEmail,
          country,
          city,
          address,
          notes: notes || undefined,
          currency,
          locale,
          paymentMethod,
          couponCode: appliedPromoCode || undefined,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? "Could not place order");
        return;
      }

      sessionStorage.setItem(
        `sidr_order_${json.data.order.orderNumber}`,
        JSON.stringify(json.data)
      );
      clearCart();
      router.push(`/orders/${json.data.order.orderNumber}`);
    } catch {
      toast.error("Network error while placing order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Distraction-free Checkout Header */}
      <header className="border-b border-border bg-canvas">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs text-ink-muted hover:text-ink"
          >
            <BackArrow className="h-3.5 w-3.5" />
            <span>{t.checkout.returnToBag}</span>
          </Link>

          <Link
            href="/"
            className="font-editorial text-xl tracking-[0.14em] text-ink sm:text-2xl"
          >
            {brandName}
          </Link>

          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
            <Lock className="h-3.5 w-3.5 text-gold" />
            <span className="hidden sm:inline">{t.checkout.secureCheckout}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 sm:py-14">
        {cart.length === 0 ? (
          <div className="border border-border bg-surface p-12 text-center">
            <p className="font-editorial text-3xl text-ink">{t.cart.emptyTitle}</p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/shop">{t.cart.exploreBtn}</Link>
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12"
          >
            {/* Left Column: Form */}
            <div className="space-y-10 lg:col-span-7">
              {/* 1. Contact */}
              <section>
                <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
                  <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">
                    {t.checkout.contactInfo}
                  </h2>
                  <span className="text-[11px] text-ink-muted">
                    {t.checkout.guestBadge}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.fullName} *
                    </label>
                    <Input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.checkout.fullNamePlaceholder}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.phone} *
                    </label>
                    <div className="flex">
                      <select
                        value={dialCode}
                        onChange={(e) => setDialCode(e.target.value)}
                        className="h-10 border border-e-0 border-border bg-surface px-3 text-xs font-medium text-ink focus:outline-none"
                      >
                        {DIAL_CODES.map((d) => (
                          <option key={d.code} value={d.code}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        required
                        type="tel"
                        value={phoneLocal}
                        onChange={(e) => setPhoneLocal(e.target.value)}
                        placeholder="100 234 5678"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.email}
                    </label>
                    <Input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                  </div>
                </div>
              </section>

              {/* 2. Shipping */}
              <section>
                <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
                  <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">
                    {t.checkout.shippingAddress}
                  </h2>
                  <span className="text-[11px] text-ink-muted">
                    {t.checkout.complimentaryCourier}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.country} *
                    </label>
                    <select
                      value={country}
                      onChange={(e) => {
                        const next = e.target.value;
                        setCountry(next);
                        const match = COUNTRIES.find((c) => c.code === next);
                        if (match) setCity(match.defaultCity);
                      }}
                      className="h-10 w-full border border-border bg-canvas px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {locale === "ar" ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.city} *
                    </label>
                    <Input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.address} *
                    </label>
                    <Input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.checkout.addressPlaceholder}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {t.checkout.notes}
                    </label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.checkout.notesPlaceholder}
                    />
                  </div>
                </div>
              </section>

              {/* 3. Payment */}
              <section>
                <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
                  <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">
                    {t.checkout.paymentMethod}
                  </h2>
                  <span className="text-[11px] text-ink-muted">
                    {t.checkout.encrypted}
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: "COD" as PaymentMethodType,
                      title: t.checkout.codTitle,
                      desc: t.checkout.codDesc,
                      badge: t.checkout.mostPopular,
                    },
                    {
                      id: "CARD" as PaymentMethodType,
                      title: t.checkout.cardTitle,
                      desc: t.checkout.cardDesc,
                      icon: CreditCard,
                    },
                    {
                      id: "WHATSAPP" as PaymentMethodType,
                      title: t.checkout.waTitle,
                      desc: t.checkout.waDesc,
                      icon: MessageCircle,
                    },
                  ].map((option) => {
                    const selected = paymentMethod === option.id;
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-4 border p-4 text-start transition-colors",
                          selected
                            ? "border-ink bg-surface/60"
                            : "border-border bg-canvas hover:border-ink/50"
                        )}
                      >
                        <div className="flex items-start gap-3.5">
                          <span
                            className={cn(
                              "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border",
                              selected
                                ? "border-ink bg-ink"
                                : "border-ink bg-canvas"
                            )}
                          >
                            {selected && (
                              <span className="h-1.5 w-1.5 bg-canvas" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-ink">
                              {option.title}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {option.desc}
                            </p>
                          </div>
                        </div>
                        {option.badge ? (
                          <Badge variant="gold">{option.badge}</Badge>
                        ) : Icon ? (
                          <Icon className="h-4 w-4 text-gold shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </section>

              <div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting
                    ? t.checkout.submitting
                    : `${t.checkout.completeOrder} • ${formatCurrency(
                        totalEgp,
                        currency,
                        settings.currencyRates,
                        locale
                      )}`}
                </Button>
                <p className="mt-3 text-center text-[11px] text-ink-muted">
                  {t.checkout.trustCaption}
                </p>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary */}
            <div className="lg:col-span-5">
              <div className="sticky top-8 border border-border bg-surface p-6 sm:p-8">
                <h2 className="font-editorial text-2xl font-normal text-ink">
                  {t.checkout.orderSummary}
                </h2>

                <div className="mt-5 divide-y divide-border border-y border-border">
                  {cart.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-14 shrink-0 border border-border bg-canvas">
                          <img
                            src={item.image}
                            alt={
                              locale === "ar" ? item.nameAr : item.nameEn
                            }
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center bg-ink text-[10px] font-medium text-canvas">
                            {item.quantity}
                          </span>
                        </div>
                        <div>
                          <p className="font-editorial text-lg leading-tight text-ink">
                            {locale === "ar" ? item.nameAr : item.nameEn}
                          </p>
                          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                            {item.concentration} • {item.variantLabel}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-ink">
                        {formatCurrency(
                          item.unitPriceEgp * item.quantity,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="mt-5 flex gap-2">
                  <Input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t.cart.promoPlaceholder}
                    className="uppercase text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyPromo}
                  >
                    {t.cart.apply}
                  </Button>
                </div>

                {/* Breakdown */}
                <div className="mt-6 space-y-2.5 border-t border-border pt-5 text-xs">
                  <div className="flex justify-between text-ink-muted">
                    <span>{t.cart.subtotal}</span>
                    <span className="text-ink">
                      {formatCurrency(
                        subtotalEgp,
                        currency,
                        settings.currencyRates,
                        locale
                      )}
                    </span>
                  </div>

                  {discountEgp > 0 && (
                    <div className="flex justify-between text-gold">
                      <span>
                        {t.cart.discount} ({appliedPromoCode})
                      </span>
                      <span>
                        -
                        {formatCurrency(
                          discountEgp,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-ink-muted">
                    <span>{t.cart.shipping}</span>
                    <span>
                      {shippingFeeEgp === 0 ? (
                        <span className="font-medium text-gold">
                          {t.cart.free}
                        </span>
                      ) : (
                        formatCurrency(
                          shippingFeeEgp,
                          currency,
                          settings.currencyRates,
                          locale
                        )
                      )}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border pt-4">
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink">
                      {t.cart.total}
                    </span>
                    <span className="font-editorial text-2xl text-ink">
                      {formatCurrency(
                        totalEgp,
                        currency,
                        settings.currencyRates,
                        locale
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2.5 border-t border-border pt-4 text-[11px] text-ink-muted">
                  <Sparkles className="h-4 w-4 shrink-0 text-gold" />
                  <span>{t.checkout.giftNote}</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
