"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function TrackOrderPage() {
  const router = useRouter();
  const locale = useStoreUI((s) => s.locale);
  const t = dictionary[locale];

  const [orderNumber, setOrderNumber] = React.useState("SDR-10482");
  const [phone, setPhone] = React.useState("+201002345678");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        <div className="border border-border bg-surface p-8 sm:p-12">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold">
            {t.nav.trackOrder}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-ink">
            {t.order.trackAnother}
          </h1>
          <p className="mt-2 text-xs text-ink-muted">{t.order.trackSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                {t.order.orderNumberLabel}
              </label>
              <Input
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="uppercase"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                {t.order.phoneLabel}
              </label>
              <Input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full">
              {t.order.trackBtn}
            </Button>
          </form>
        </div>
      </div>
    </StoreShell>
  );
}
