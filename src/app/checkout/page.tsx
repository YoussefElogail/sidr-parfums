"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  Copy,
  Lock,
  MessageCircle,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  localizeConcentration,
  localizeVariantLabel,
} from "@/lib/utils";
import { calculateBuy2Get1DiscountEgp } from "@/lib/pricing";
import { calculatePromoDiscountEgp, useStoreUI } from "@/store/use-store-ui";
import type { PaymentMethodType } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LUXURY_EASE } from "@/components/ui/motion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  createCheckoutFormSchema,
  createPromoFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { CartDrawer } from "@/components/storefront/CartDrawer";

const DIAL_CODES = [
  { code: "+20", country: "EG" },
  { code: "+966", country: "SA" },
  { code: "+971", country: "AE" },
  { code: "+965", country: "KW" },
  { code: "+974", country: "QA" },
];

const COUNTRIES = [
  {
    code: "EG",
    en: "Egypt",
    ar: "مصر",
    defaultCityEn: "Cairo",
    defaultCityAr: "القاهرة",
    dialCode: "+20",
  },
  {
    code: "SA",
    en: "Saudi Arabia",
    ar: "المملكة العربية السعودية",
    defaultCityEn: "Riyadh",
    defaultCityAr: "الرياض",
    dialCode: "+966",
  },
  {
    code: "AE",
    en: "United Arab Emirates",
    ar: "الإمارات العربية المتحدة",
    defaultCityEn: "Dubai",
    defaultCityAr: "دبي",
    dialCode: "+971",
  },
  {
    code: "KW",
    en: "Kuwait",
    ar: "الكويت",
    defaultCityEn: "Kuwait City",
    defaultCityAr: "مدينة الكويت",
    dialCode: "+965",
  },
  {
    code: "QA",
    en: "Qatar",
    ar: "قطر",
    defaultCityEn: "Doha",
    defaultCityAr: "الدوحة",
    dialCode: "+974",
  },
];

interface FormErrors {
  customerName?: string;
  phoneLocal?: string;
  customerEmail?: string;
  country?: string;
  city?: string;
  address?: string;
  notes?: string;
  instapayRef?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const cart = useStoreUI((s) => s.cart);
  const appliedPromo = useStoreUI((s) => s.appliedPromo);
  const appliedPromoCode = useStoreUI((s) => s.appliedPromoCode);
  const setAppliedPromo = useStoreUI((s) => s.setAppliedPromo);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);
  const clearCart = useStoreUI((s) => s.clearCart);

  const t = dictionary[locale];
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;

  const [customerName, setCustomerName] = React.useState("");
  const [dialCode, setDialCode] = React.useState("+20");
  const [phoneLocal, setPhoneLocal] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [country, setCountry] = React.useState("EG");
  const [city, setCity] = React.useState(locale === "ar" ? "القاهرة" : "Cairo");
  const [address, setAddress] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [instapayRef, setInstapayRef] = React.useState("");
  const [copiedIpa, setCopiedIpa] = React.useState(false);
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethodType>("COD");
  const [promoInput, setPromoInput] = React.useState(appliedPromoCode ?? "");
  const [promoError, setPromoError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setPromoInput(appliedPromoCode ?? "");
  }, [appliedPromoCode]);

  const subtotalEgp = cart.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const buy2Get1Enabled = Boolean(settings.siteConfig?.buy2Get1Offer?.enabled);
  const bundleSummary = calculateBuy2Get1DiscountEgp(cart, buy2Get1Enabled);
  const bundleDiscountEgp = bundleSummary.discountEgp;
  const afterBundleEgp = Math.max(0, subtotalEgp - bundleDiscountEgp);
  const couponDiscountEgp = calculatePromoDiscountEgp(
    afterBundleEgp,
    appliedPromo
  );
  const discountEgp = bundleDiscountEgp + couponDiscountEgp;
  const netSubtotalEgp = Math.max(0, afterBundleEgp - couponDiscountEgp);
  const shippingFeeEgp =
    netSubtotalEgp >= (settings.freeShippingMin || 2000)
      ? 0
      : settings.shippingFees[country] ?? settings.shippingFees.EG ?? 95;
  const totalEgp = netSubtotalEgp + shippingFeeEgp;

  const handleCountryChange = (nextCode: string) => {
    setCountry(nextCode);
    const match = COUNTRIES.find((c) => c.code === nextCode);
    if (match) {
      setCity(locale === "ar" ? match.defaultCityAr : match.defaultCityEn);
      setDialCode(match.dialCode);
      setErrors((prev) => ({ ...prev, city: undefined }));
    }
  };

  const handleCopyIpa = async () => {
    try {
      await navigator.clipboard.writeText(settings.instapayHandle);
      setCopiedIpa(true);
      toast.success(t.checkout.instapayCopied);
      setTimeout(() => setCopiedIpa(false), 2000);
    } catch {
      toast.success(settings.instapayHandle);
    }
  };

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPromo = createPromoFormSchema(locale).safeParse({
      code: promoInput,
    });
    if (!parsedPromo.success) {
      const promoErr =
        formatZodFieldErrors(parsedPromo.error).code ??
        t.validation.promoRequired;
      setPromoError(promoErr);
      toast.error(promoErr);
      return;
    }
    setPromoError(null);
    if (subtotalEgp <= 0) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: parsedPromo.data.code.toUpperCase(),
        subtotalEgp,
        currency,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      const msg = json?.error?.message ?? t.cart.promoError;
      setPromoError(msg);
      toast.error(msg);
      setAppliedPromo(null);
      return;
    }
    const coupon = json.data.coupon;
    setAppliedPromo({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
    });
    setPromoError(null);
    toast.success(t.cart.promoApplied.replace("{code}", coupon.code));
  };

  const validateForm = (): boolean => {
    const parsed = createCheckoutFormSchema(locale).safeParse({
      customerName,
      phoneLocal,
      customerEmail,
      country,
      city,
      address,
      notes,
      instapayRef,
    });
    if (!parsed.success) {
      setErrors(formatZodFieldErrors(parsed.error));
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error(t.cart.emptyTitle);
      return;
    }
    if (!validateForm()) {
      toast.error(t.checkout.checkFieldsToast);
      return;
    }

    setSubmitting(true);
    try {
      const fullPhone = `${dialCode}${phoneLocal.replace(/\D/g, "")}`;
      const combinedNotes = [
        notes.trim(),
        paymentMethod === "INSTAPAY" && instapayRef.trim()
          ? `InstaPay Ref: ${instapayRef.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: fullPhone,
          customerEmail: customerEmail.trim(),
          country,
          city: city.trim(),
          address: address.trim(),
          notes: combinedNotes || undefined,
          currency,
          locale,
          paymentMethod,
          couponCode:
            discountEgp > 0 && appliedPromoCode ? appliedPromoCode : undefined,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.checkout.orderFailedToast);
        return;
      }

      sessionStorage.setItem(
        `sidr_order_${json.data.order.orderNumber}`,
        JSON.stringify(json.data)
      );
      clearCart();
      router.push(`/orders/${json.data.order.orderNumber}?placed=1`);
    } catch {
      toast.error(t.checkout.networkErrorToast);
    } finally {
      setSubmitting(false);
    }
  };

  const enabledPayments = settings.siteConfig?.enabledPayments ?? {
    COD: true,
    INSTAPAY: true,
    WHATSAPP: true,
  };

  const allPaymentOptions: Array<{
    id: PaymentMethodType;
    enabled: boolean;
    title: string;
    desc: string;
    badge?: string;
    icon: typeof Banknote;
  }> = [
    {
      id: "COD",
      enabled: enabledPayments.COD,
      title: t.checkout.codTitle,
      desc: t.checkout.codDesc,
      badge: t.checkout.mostPopular,
      icon: Banknote,
    },
    {
      id: "INSTAPAY",
      enabled: enabledPayments.INSTAPAY,
      title: t.checkout.instapayTitle,
      desc: t.checkout.instapayDesc,
      badge: t.checkout.instapayBadge,
      icon: Smartphone,
    },
    {
      id: "WHATSAPP",
      enabled: enabledPayments.WHATSAPP,
      title: t.checkout.waTitle,
      desc: t.checkout.waDesc,
      icon: MessageCircle,
    },
  ];

  const paymentOptions = allPaymentOptions.filter((o) => o.enabled);

  React.useEffect(() => {
    if (
      paymentOptions.length > 0 &&
      !paymentOptions.some((o) => o.id === paymentMethod)
    ) {
      setPaymentMethod(paymentOptions[0].id);
    }
  }, [paymentOptions, paymentMethod]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Distraction-free Checkout Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setCartOpen(true)}
            className="px-2 text-ink-muted hover:text-ink"
          >
            <BackArrow className="h-3.5 w-3.5" />
            <span>{t.checkout.returnToBag}</span>
          </Button>

          <Link
            href="/"
            className="flex items-center gap-2 font-editorial text-xl tracking-[0.14em] text-ink sm:text-2xl"
          >
            <img
              src={settings.logoUrl || "/images/sidr-logo.svg"}
              alt={brandName}
              className="h-7 w-7 object-contain"
            />
            <span>{brandName}</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
            <Lock className="h-3.5 w-3.5 text-gold" />
            <span className="hidden sm:inline">{t.checkout.secureCheckout}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8 sm:py-14">
        {cart.length === 0 ? (
          <Card className="bg-surface p-12 text-center">
            <p className="font-editorial text-3xl text-ink">{t.cart.emptyTitle}</p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/shop">{t.cart.exploreBtn}</Link>
            </Button>
          </Card>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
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
                    <Label htmlFor="checkout-name" className="mb-1.5">
                      {t.checkout.fullName} *
                    </Label>
                    <Input
                      id="checkout-name"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName)
                          setErrors({ ...errors, customerName: undefined });
                      }}
                      placeholder={t.checkout.fullNamePlaceholder}
                      className={cn(errors.customerName && "border-danger")}
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="checkout-phone" className="mb-1.5">
                      {t.checkout.phone} *
                    </Label>
                    <div className="flex items-stretch">
                      <Select
                        value={dialCode}
                        onValueChange={setDialCode}
                        dir={locale === "ar" ? "rtl" : "ltr"}
                      >
                        <SelectTrigger className="w-[126px] shrink-0 border-e-0 bg-surface text-xs font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DIAL_CODES.map((d) => (
                            <SelectItem key={d.code} value={d.code}>
                              {
                                t.dialCountries[
                                  d.country as keyof typeof t.dialCountries
                                ]
                              }
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        id="checkout-phone"
                        type="tel"
                        value={phoneLocal}
                        onChange={(e) => {
                          setPhoneLocal(e.target.value);
                          if (errors.phoneLocal)
                            setErrors({ ...errors, phoneLocal: undefined });
                        }}
                        placeholder="100 234 5678"
                        className={cn(
                          "flex-1",
                          errors.phoneLocal && "border-danger"
                        )}
                      />
                    </div>
                    {errors.phoneLocal && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.phoneLocal}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="checkout-email" className="mb-1.5">
                      {t.checkout.email}
                    </Label>
                    <Input
                      id="checkout-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value);
                        if (errors.customerEmail)
                          setErrors({ ...errors, customerEmail: undefined });
                      }}
                      placeholder="name@example.com"
                      className={cn(errors.customerEmail && "border-danger")}
                    />
                    {errors.customerEmail && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.customerEmail}
                      </p>
                    )}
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
                    <Label className="mb-1.5">{t.checkout.country} *</Label>
                    <Select
                      value={country}
                      onValueChange={handleCountryChange}
                      dir={locale === "ar" ? "rtl" : "ltr"}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {locale === "ar" ? c.ar : c.en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="checkout-city" className="mb-1.5">
                      {t.checkout.city} *
                    </Label>
                    <Input
                      id="checkout-city"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (errors.city)
                          setErrors({ ...errors, city: undefined });
                      }}
                      className={cn(errors.city && "border-danger")}
                    />
                    {errors.city && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="checkout-address" className="mb-1.5">
                      {t.checkout.address} *
                    </Label>
                    <Input
                      id="checkout-address"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address)
                          setErrors({ ...errors, address: undefined });
                      }}
                      placeholder={t.checkout.addressPlaceholder}
                      className={cn(errors.address && "border-danger")}
                    />
                    {errors.address && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="checkout-notes" className="mb-1.5">
                      {t.checkout.notes}
                    </Label>
                    <Textarea
                      id="checkout-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.checkout.notesPlaceholder}
                    />
                  </div>
                </div>
              </section>

              {/* 3. Payment (COD / InstaPay / WhatsApp via Shadcn RadioGroup) */}
              <section>
                <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
                  <h2 className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink">
                    {t.checkout.paymentMethod}
                  </h2>
                  <span className="text-[11px] text-ink-muted">
                    {t.checkout.encrypted}
                  </span>
                </div>

                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(val) =>
                    setPaymentMethod(val as PaymentMethodType)
                  }
                  dir={locale === "ar" ? "rtl" : "ltr"}
                >
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.id;
                    const Icon = option.icon;
                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "border transition-colors",
                          selected
                            ? "border-ink bg-surface/60"
                            : "border-border bg-canvas hover:border-ink/50"
                        )}
                      >
                        <label
                          htmlFor={`pay-${option.id}`}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 p-4"
                        >
                          <div className="flex items-start gap-3.5">
                            <RadioGroupItem
                              id={`pay-${option.id}`}
                              value={option.id}
                              className="mt-0.5"
                            />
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
                          ) : (
                            <Icon className="h-4 w-4 shrink-0 text-gold" />
                          )}
                        </label>

                        <AnimatePresence initial={false}>
                          {selected && option.id === "INSTAPAY" && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.28, ease: LUXURY_EASE }}
                              className="overflow-hidden border-t border-border bg-canvas/80"
                            >
                              <div className="space-y-3 p-4">
                                <p className="text-xs text-ink-muted">
                                  {t.checkout.instapayInstructions}
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface px-3.5 py-2.5">
                                  <div>
                                    <span className="font-mono text-sm font-semibold text-ink">
                                      {settings.instapayHandle}
                                    </span>
                                    <p className="mt-0.5 text-[11px] text-gold">
                                      {formatCurrency(
                                        totalEgp,
                                        currency,
                                        settings.currencyRates,
                                        locale
                                      )}
                                    </p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCopyIpa}
                                  >
                                    {copiedIpa ? (
                                      <Check className="h-3.5 w-3.5 text-gold" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                    {copiedIpa
                                      ? t.checkout.instapayCopied
                                      : t.checkout.instapayCopy}
                                  </Button>
                                </div>
                                <div>
                                  <Label
                                    htmlFor="instapay-ref"
                                    className="mb-1.5"
                                  >
                                    {t.checkout.instapayRefLabel}
                                  </Label>
                                  <Input
                                    id="instapay-ref"
                                    value={instapayRef}
                                    onChange={(e) =>
                                      setInstapayRef(e.target.value)
                                    }
                                    placeholder={
                                      t.checkout.instapayRefPlaceholder
                                    }
                                  />
                                </div>
                              </div>
                            </motion.div>
                          )}

                          {selected && option.id === "WHATSAPP" && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25, ease: LUXURY_EASE }}
                              className="overflow-hidden border-t border-border bg-canvas/80"
                            >
                              <p className="p-4 text-xs text-ink-muted">
                                {t.checkout.waInlineNote}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </RadioGroup>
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
              <Card className="sticky top-24 bg-surface p-6 sm:p-8">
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
                          <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                            {localizeConcentration(item.concentration, locale)} •{" "}
                            {localizeVariantLabel(item.variantLabel, locale)}
                          </p>
                        </div>
                      </div>
                      <span className="whitespace-nowrap text-xs font-medium text-ink">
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
                <div className="mt-5 space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (promoError) setPromoError(null);
                      }}
                      placeholder={t.cart.promoPlaceholder}
                      className={cn(
                        "text-xs uppercase",
                        promoError && "border-danger"
                      )}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleApplyPromo}
                    >
                      {t.cart.apply}
                    </Button>
                  </div>
                  {promoError && (
                    <p className="text-[11px] text-danger">{promoError}</p>
                  )}
                  {appliedPromo && (
                    <div className="flex items-center justify-between border border-border bg-canvas px-3 py-1.5 text-[11px]">
                      <span
                        className={
                          couponDiscountEgp > 0 ? "text-gold" : "text-danger"
                        }
                      >
                        {couponDiscountEgp > 0
                          ? appliedPromo.code
                          : t.cart.promoMinWarning
                              .replace("{code}", appliedPromo.code)
                              .replace(
                                "{min}",
                                formatCurrency(
                                  appliedPromo.minOrderAmount,
                                  currency,
                                  settings.currencyRates,
                                  locale
                                )
                              )}
                      </span>
                      <button
                        type="button"
                        aria-label={t.cart.remove}
                        onClick={() => {
                          setAppliedPromo(null);
                          setPromoInput("");
                        }}
                        className="p-0.5 text-ink-muted hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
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

                  {bundleDiscountEgp > 0 && (
                    <div className="flex justify-between text-gold">
                      <span>{t.cart.bundleDiscount}</span>
                      <span>
                        -
                        {formatCurrency(
                          bundleDiscountEgp,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </span>
                    </div>
                  )}

                  {couponDiscountEgp > 0 && (
                    <div className="flex justify-between text-gold">
                      <span>
                        {t.cart.discount} ({appliedPromo?.code})
                      </span>
                      <span>
                        -
                        {formatCurrency(
                          couponDiscountEgp,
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

                  <Separator className="my-2" />

                  <div className="flex items-baseline justify-between pt-2">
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
              </Card>
            </div>
          </form>
        )}
      </main>

      <CartDrawer />
    </div>
  );
}
