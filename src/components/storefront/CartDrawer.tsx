"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, Sparkles, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  localizeConcentration,
  localizeVariantLabel,
} from "@/lib/utils";
import { calculateBuy2Get1DiscountEgp } from "@/lib/pricing";
import {
  createPromoFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { calculatePromoDiscountEgp, useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoldProgressBar } from "@/components/ui/motion";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function CartDrawer() {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const cart = useStoreUI((s) => s.cart);
  const isCartOpen = useStoreUI((s) => s.isCartOpen);
  const setCartOpen = useStoreUI((s) => s.setCartOpen);
  const updateQuantity = useStoreUI((s) => s.updateQuantity);
  const removeFromCart = useStoreUI((s) => s.removeFromCart);
  const appliedPromo = useStoreUI((s) => s.appliedPromo);
  const appliedPromoCode = useStoreUI((s) => s.appliedPromoCode);
  const setAppliedPromo = useStoreUI((s) => s.setAppliedPromo);

  const t = dictionary[locale];
  const [promoInput, setPromoInput] = React.useState(appliedPromoCode ?? "");
  const [promoError, setPromoError] = React.useState<string | null>(null);
  const [applying, setApplying] = React.useState(false);

  React.useEffect(() => {
    setPromoInput(appliedPromoCode ?? "");
  }, [appliedPromoCode]);

  const subtotalEgp = cart.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const discountEgp = calculatePromoDiscountEgp(subtotalEgp, appliedPromo);
  const promoBelowMin = Boolean(
    appliedPromo &&
      subtotalEgp > 0 &&
      subtotalEgp < appliedPromo.minOrderAmount
  );
  const buy2Get1Enabled = Boolean(settings.siteConfig?.buy2Get1Offer?.enabled);
  const bundleSummary = calculateBuy2Get1DiscountEgp(cart, buy2Get1Enabled);
  const bundleDiscountEgp = bundleSummary.discountEgp;
  const afterBundleEgp = Math.max(0, subtotalEgp - bundleDiscountEgp);
  const couponDiscountEgp = calculatePromoDiscountEgp(
    afterBundleEgp,
    appliedPromo
  );
  const netSubtotalEgp = Math.max(0, afterBundleEgp - couponDiscountEgp);
  const freeMin = settings.freeShippingMin || 2000;
  const remainingForFreeEgp = Math.max(0, freeMin - netSubtotalEgp);
  const progressPercent = Math.min(
    100,
    Math.round((netSubtotalEgp / freeMin) * 100)
  );

  const waClean = settings.whatsappNumber.replace(/\D/g, "");
  const whatsappText = encodeURIComponent(
    cart
      .map(
        (i) =>
          `• ${locale === "ar" ? i.nameAr : i.nameEn} (${i.variantLabel}) × ${i.quantity}`
      )
      .join("\n")
  );

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createPromoFormSchema(locale).safeParse({ code: promoInput });
    if (!parsed.success) {
      setPromoError(
        formatZodFieldErrors(parsed.error).code ?? t.validation.promoRequired
      );
      return;
    }
    setPromoError(null);
    if (subtotalEgp <= 0) return;

    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: parsed.data.code.toUpperCase(),
          subtotalEgp,
          currency,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const errMsg = json?.error?.message ?? t.cart.promoError;
        setPromoError(errMsg);
        toast.error(errMsg);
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
    } catch {
      toast.error(t.cart.promoError);
    } finally {
      setApplying(false);
    }
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="end" className="p-0">
        <SheetHeader>
          <SheetTitle className="tracking-[0.06em]">
            {t.cart.title} ({totalCount})
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <p className="font-editorial text-2xl text-ink">{t.cart.emptyTitle}</p>
            <p className="mt-2 text-xs text-ink-muted">{t.cart.emptySubtitle}</p>
            <Button asChild className="mt-6" onClick={() => setCartOpen(false)}>
              <Link href="/shop">{t.cart.exploreBtn}</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress */}
            <div className="border-b border-border bg-surface px-6 py-3.5">
              <p className="mb-2 text-[11px] font-medium text-ink">
                {remainingForFreeEgp <= 0
                  ? t.cart.freeShippingUnlocked
                  : t.cart.freeShippingRemaining.replace(
                      "{amount}",
                      formatCurrency(
                        remainingForFreeEgp,
                        currency,
                        settings.currencyRates,
                        locale
                      )
                    )}
              </p>
              <GoldProgressBar percent={progressPercent} />
            </div>

            {/* Buy 2 Get 1 Free Offer Status */}
            {buy2Get1Enabled && (
              <div className="border-b border-border bg-gold-soft/40 px-6 py-2.5">
                <div className="flex items-center gap-2 text-[11px] font-medium text-ink">
                  <span className="shrink-0 bg-gold px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white">
                    {t.cart.buy2Get1Badge}
                  </span>
                  <span className="leading-snug">
                    {bundleSummary.hasBundleDiscount
                      ? t.cart.buy2Get1Applied
                          .replace("{count}", String(bundleSummary.freeItemsCount))
                          .replace(
                            "{amount}",
                            formatCurrency(
                              bundleDiscountEgp,
                              currency,
                              settings.currencyRates,
                              locale
                            )
                          )
                      : t.cart.buy2Get1AddMore.replace(
                          "{needed}",
                          String(bundleSummary.unitsNeededForNextFree)
                        )}
                  </span>
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="divide-y divide-border">
                {cart.map((item) => {
                  const itemName = locale === "ar" ? item.nameAr : item.nameEn;
                  return (
                    <div
                      key={item.variantId}
                      className="flex gap-4 py-4 first:pt-1"
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="h-20 w-20 shrink-0 overflow-hidden border border-border bg-surface"
                      >
                        <img
                          src={item.image}
                          alt={itemName}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="font-editorial text-lg leading-tight text-ink hover:text-gold"
                            >
                              {itemName}
                            </Link>
                            <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                              {localizeVariantLabel(item.variantLabel, locale)} •{" "}
                              {localizeConcentration(item.concentration, locale)}
                            </p>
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

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex h-9 items-center border border-border">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity - 1)
                              }
                              className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[24px] text-center text-xs font-medium text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity + 1)
                              }
                              className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.variantId)}
                            className="inline-flex min-h-[36px] items-center gap-1 text-[11px] text-ink-muted underline underline-offset-4 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {t.cart.remove}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Complimentary Sample Strip */}
              <div className="mt-4 flex items-center gap-2.5 border border-border bg-surface px-3.5 py-2.5 text-xs text-ink">
                <Sparkles className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.5} />
                <span>{t.cart.complimentarySample}</span>
              </div>

              {/* Promo Code */}
              <form
                noValidate
                onSubmit={handleApplyPromo}
                className="mt-4 space-y-1.5"
              >
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                    <Input
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (promoError) setPromoError(null);
                      }}
                      placeholder={t.cart.promoPlaceholder}
                      className={cn(
                        "ps-9 text-xs uppercase",
                        promoError && "border-danger"
                      )}
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="outline"
                    size="md"
                    disabled={applying}
                  >
                    {t.cart.apply}
                  </Button>
                </div>
                {promoError && (
                  <p className="text-[11px] text-danger">{promoError}</p>
                )}
              </form>

              {appliedPromo && (
                <div className="mt-2 flex items-center justify-between gap-2 border border-border bg-surface px-3 py-2 text-[11px]">
                  <span className={promoBelowMin ? "text-danger" : "text-ink"}>
                    {promoBelowMin
                      ? t.cart.promoMinWarning
                          .replace("{code}", appliedPromo.code)
                          .replace(
                            "{min}",
                            formatCurrency(
                              appliedPromo.minOrderAmount,
                              currency,
                              settings.currencyRates,
                              locale
                            )
                          )
                      : `${appliedPromo.code} (${appliedPromo.discountType === "PERCENT" ? `${appliedPromo.discountValue}%` : formatCurrency(appliedPromo.discountValue, currency, settings.currencyRates, locale)})`}
                  </span>
                  <button
                    type="button"
                    aria-label={t.cart.remove}
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput("");
                    }}
                    className="p-1 text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Sticky Footer Summary */}
            <div className="space-y-3 border-t border-border bg-canvas px-6 py-5">
              <div className="space-y-1.5 text-xs">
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
                    {remainingForFreeEgp <= 0 ? (
                      <span className="font-medium text-gold">{t.cart.free}</span>
                    ) : (
                      t.cart.calculatedCheckout
                    )}
                  </span>
                </div>

                <Separator className="my-2" />

                <div className="flex justify-between text-sm font-medium text-ink">
                  <span>{t.cart.total}</span>
                  <span>
                    {formatCurrency(
                      netSubtotalEgp,
                      currency,
                      settings.currencyRates,
                      locale
                    )}
                  </span>
                </div>
              </div>

              <Button
                asChild
                size="lg"
                className="w-full"
                onClick={() => setCartOpen(false)}
              >
                <Link href="/checkout">{t.cart.proceedCheckout}</Link>
              </Button>

              <a
                href={`https://wa.me/${waClean}?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[11px] text-ink-muted underline underline-offset-4 hover:text-ink"
              >
                {t.cart.whatsappBag}
              </a>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
