"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, MessageCircle, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  localizePaymentMethod,
  localizeVariantLabel,
} from "@/lib/utils";
import {
  createTrackFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { useStoreUI } from "@/store/use-store-ui";
import type { OrderDTO } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StoreShell } from "@/components/storefront/StoreShell";

const STAGE_INDEX: Record<string, number> = {
  NEW: 0,
  PREPARING: 1,
  SHIPPED: 2,
  DELIVERED: 3,
};

function OrderDetailsContent() {
  const params = useParams<{ orderNumber: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const t = dictionary[locale];

  const isJustPlaced = searchParams.get("placed") === "1";

  const [order, setOrder] = React.useState<OrderDTO | null>(null);
  const [whatsappUrl, setWhatsappUrl] = React.useState<string>("");
  const [verifyPhone, setVerifyPhone] = React.useState("");
  const [verifyError, setVerifyError] = React.useState<string | null>(null);
  const [trackOrderNum, setTrackOrderNum] = React.useState("");
  const [trackPhone, setTrackPhone] = React.useState("");
  const [trackErrors, setTrackErrors] = React.useState<{
    orderNumber?: string;
    phone?: string;
  }>({});
  const [copiedIpa, setCopiedIpa] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const orderNumber = params.orderNumber;
    const cached = sessionStorage.getItem(`sidr_order_${orderNumber}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as {
          order: OrderDTO;
          whatsappUrl: string;
        };
        setOrder(parsed.order);
        setWhatsappUrl(parsed.whatsappUrl);
        setLoading(false);
        return;
      } catch {}
    }
    setLoading(false);
  }, [params.orderNumber]);

  const handleTrackLookup = async (
    orderNumber: string,
    phone: string,
    source: "verify" | "bottom",
    e?: React.FormEvent
  ) => {
    e?.preventDefault();
    const parsed = createTrackFormSchema(locale).safeParse({
      orderNumber,
      phone,
    });
    if (!parsed.success) {
      const errs = formatZodFieldErrors(parsed.error);
      if (source === "verify") {
        setVerifyError(errs.phone ?? t.validation.invalidPhone);
      } else {
        setTrackErrors(errs);
      }
      return;
    }
    setVerifyError(null);
    setTrackErrors({});

    const res = await fetch(
      `/api/orders/track?orderNumber=${encodeURIComponent(
        parsed.data.orderNumber.toUpperCase()
      )}&phone=${encodeURIComponent(parsed.data.phone)}`
    );
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? t.order.orderNotFound);
      return;
    }
    sessionStorage.setItem(
      `sidr_order_${json.data.order.orderNumber}`,
      JSON.stringify(json.data)
    );
    setOrder(json.data.order);
    setWhatsappUrl(json.data.whatsappUrl);
    if (json.data.order.orderNumber !== params.orderNumber) {
      router.push(`/orders/${json.data.order.orderNumber}`);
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

  const activeStage = order ? STAGE_INDEX[order.status] ?? 0 : 0;

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-12 sm:px-8 sm:py-16">
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : !order ? (
        <Card className="bg-surface p-8 text-center sm:p-12">
          <h1 className="font-editorial text-3xl text-ink">
            {t.order.orderPrefix} #{params.orderNumber}
          </h1>
          <p className="mt-2 text-xs text-ink-muted">{t.order.trackSubtitle}</p>
          <form
            noValidate
            onSubmit={(e) =>
              handleTrackLookup(params.orderNumber, verifyPhone, "verify", e)
            }
            className="mx-auto mt-6 max-w-md space-y-2"
          >
            <div className="flex gap-2">
              <Input
                value={verifyPhone}
                onChange={(e) => {
                  setVerifyPhone(e.target.value);
                  if (verifyError) setVerifyError(null);
                }}
                placeholder="+20 100 234 5678"
                className={cn(verifyError && "border-danger")}
              />
              <Button type="submit">{t.order.trackBtn}</Button>
            </div>
            {verifyError && (
              <p className="text-start text-[11px] text-danger">
                {verifyError}
              </p>
            )}
          </form>
        </Card>
      ) : (
        <>
          {/* Confirmation / Status Hero */}
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-gold bg-canvas text-gold">
              <Check className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h1 className="mt-5 font-editorial text-4xl font-normal text-ink sm:text-5xl">
              {isJustPlaced ? t.order.thankYou : t.order.orderStatusTitle}
            </h1>
            <div className="mt-4">
              <Badge variant="outline" className="px-4 py-1 text-ink">
                {t.order.orderPrefix} #{order.orderNumber}
              </Badge>
            </div>
            <p className="mt-4 text-xs text-ink-muted sm:text-sm">
              {order.status === "CANCELLED"
                ? t.order.cancelledMsg
                : t.order.receivedMsg}
            </p>
          </div>

          {/* InstaPay Transfer Reminder Banner */}
          {order.paymentMethod === "INSTAPAY" && order.status !== "CANCELLED" && (
            <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 border-gold/50 bg-surface p-5">
              <div className="flex items-start gap-3">
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink">
                    {t.checkout.instapayTitle}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {t.order.instapayReminder.replace(
                      "{handle}",
                      settings.instapayHandle
                    )}
                  </p>
                </div>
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
                {settings.instapayHandle}
              </Button>
            </Card>
          )}

          {/* 4-Stage Visual Order Status Stepper */}
          {order.status !== "CANCELLED" && (
            <div className="mt-12 grid grid-cols-2 gap-4 border-y border-border py-8 sm:grid-cols-4">
              {t.order.stages.map((stage, idx) => {
                const completed = idx < activeStage;
                const active = idx === activeStage;
                return (
                  <div key={stage.key} className="text-center">
                    <div
                      className={cn(
                        "mx-auto flex h-7 w-7 items-center justify-center border text-[10px]",
                        completed
                          ? "border-gold bg-gold text-white"
                          : active
                          ? "border-gold bg-canvas text-gold"
                          : "border-border bg-canvas text-ink-muted"
                      )}
                    >
                      {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </div>
                    <p
                      className={cn(
                        "mt-2.5 text-[10px] font-medium uppercase tracking-[0.12em]",
                        active || completed ? "text-ink" : "text-ink-muted"
                      )}
                    >
                      {stage.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {stage.sub}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2-Column Order Details Card */}
          <Card className="mt-10 grid grid-cols-1 gap-8 bg-surface p-6 sm:p-8 md:grid-cols-2">
            <div>
              <p className="border-b border-border pb-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {t.checkout.orderSummary}
              </p>

              <div className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          item.imageSnapshot || "/images/products/royal-oud-1.jpg"
                        }
                        alt={item.productNameSnapshot}
                        className="h-14 w-14 border border-border bg-canvas object-cover"
                      />
                      <div>
                        <p className="font-editorial text-lg text-ink">
                          {item.productNameSnapshot}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                          {localizeVariantLabel(
                            item.variantLabelSnapshot,
                            locale
                          )}{" "}
                          • {t.order.qty}: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="whitespace-nowrap text-xs font-medium text-ink">
                      {formatCurrency(
                        item.unitPrice * item.quantity,
                        currency,
                        settings.currencyRates,
                        locale
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex justify-between text-ink-muted">
                  <span>{t.cart.subtotal}</span>
                  <span className="text-ink">
                    {formatCurrency(
                      order.subtotal,
                      currency,
                      settings.currencyRates,
                      locale
                    )}
                  </span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-gold">
                    <span>{t.cart.discount}</span>
                    <span>
                      -
                      {formatCurrency(
                        order.discountAmount,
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
                    {order.shippingFee === 0 ? (
                      <span className="text-gold">{t.cart.free}</span>
                    ) : (
                      formatCurrency(
                        order.shippingFee,
                        currency,
                        settings.currencyRates,
                        locale
                      )
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-sm font-medium text-ink">
                  <span>{t.cart.total}</span>
                  <span className="font-editorial text-xl">
                    {formatCurrency(
                      order.total,
                      currency,
                      settings.currencyRates,
                      locale
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs md:border-s md:border-border md:ps-8">
              <p className="border-b border-border pb-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                {t.order.shippingPayment}
              </p>

              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {t.order.customerName}
                </p>
                <p className="mt-0.5 text-sm text-ink">{order.customerName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {t.order.phone}
                </p>
                <p className="mt-0.5 text-sm text-ink">{order.customerPhone}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {t.order.address}
                </p>
                <p className="mt-0.5 text-sm text-ink">
                  {order.city} — {order.address}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {t.order.payment}
                </p>
                <p className="mt-0.5 text-sm text-ink">
                  {localizePaymentMethod(order.paymentMethod, locale)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  {t.order.estimated}
                </p>
                <p className="mt-0.5 text-sm text-ink">
                  {t.order.estimatedVal}
                </p>
              </div>
            </div>
          </Card>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {whatsappUrl && (
              <Button asChild size="lg">
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="h-4 w-4 text-gold" />
                  {t.order.confirmWhatsapp}
                </a>
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              <Link href="/shop">{t.order.continueShopping}</Link>
            </Button>
          </div>
        </>
      )}

      {/* Track Another Order Utility Card */}
      <Card className="mt-14 p-6 sm:p-8">
        <h2 className="font-editorial text-2xl text-ink">
          {t.order.trackAnother}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">{t.order.trackSubtitle}</p>

        <form
          noValidate
          onSubmit={(e) =>
            handleTrackLookup(trackOrderNum, trackPhone, "bottom", e)
          }
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <Input
              value={trackOrderNum}
              onChange={(e) => {
                setTrackOrderNum(e.target.value);
                if (trackErrors.orderNumber)
                  setTrackErrors((prev) => ({
                    ...prev,
                    orderNumber: undefined,
                  }));
              }}
              placeholder={t.order.orderNumberPlaceholder}
              className={cn(
                "uppercase",
                trackErrors.orderNumber && "border-danger"
              )}
            />
            {trackErrors.orderNumber && (
              <p className="mt-1 text-[11px] text-danger">
                {trackErrors.orderNumber}
              </p>
            )}
          </div>
          <div className="sm:col-span-4">
            <Input
              value={trackPhone}
              onChange={(e) => {
                setTrackPhone(e.target.value);
                if (trackErrors.phone)
                  setTrackErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder="+20 100 234 5678"
              className={cn(trackErrors.phone && "border-danger")}
            />
            {trackErrors.phone && (
              <p className="mt-1 text-[11px] text-danger">
                {trackErrors.phone}
              </p>
            )}
          </div>
          <div className="sm:col-span-3">
            <Button type="submit" className="w-full">
              {t.order.trackBtn}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <StoreShell>
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-[1040px] px-4 py-12 sm:px-8 sm:py-16">
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <OrderDetailsContent />
      </React.Suspense>
    </StoreShell>
  );
}
