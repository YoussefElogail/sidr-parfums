"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function TrackOrderPage() {
  const router = useRouter();
  const locale = useStoreUI((s) => s.locale);
  const t = dictionary[locale];

  const [orderNumber, setOrderNumber] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim().toUpperCase()
        )}&phone=${encodeURIComponent(phone.trim())}`
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? "Order not found");
        return;
      }
      sessionStorage.setItem(
        `sidr_order_${json.data.order.orderNumber}`,
        JSON.stringify(json.data)
      );
      router.push(`/orders/${json.data.order.orderNumber}`);
    } catch {
      toast.error("Failed to lookup order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StoreShell>
      <div className="mx-auto max-w-[680px] px-4 py-16 sm:px-8 sm:py-24">
        <Card className="bg-surface p-8 sm:p-12">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
            {t.nav.trackOrder}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-ink">
            {t.order.trackTitle}
          </h1>
          <p className="mt-2 text-xs text-ink-muted">{t.order.trackSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="track-order-number" className="mb-1.5">
                {t.order.orderNumberLabel}
              </Label>
              <Input
                id="track-order-number"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. SDR-10482"
                className="uppercase"
              />
            </div>

            <div>
              <Label htmlFor="track-phone" className="mb-1.5">
                {t.order.phoneLabel}
              </Label>
              <Input
                id="track-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 100 234 5678"
              />
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full">
              {t.order.trackBtn}
            </Button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setOrderNumber("SDR-10482");
                  setPhone("+201002345678");
                }}
                className="text-[11px] text-ink-muted underline underline-offset-4 hover:text-gold transition-colors"
              >
                {t.order.demoOrderHint}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </StoreShell>
  );
}
