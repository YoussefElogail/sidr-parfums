"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function StoreFooter() {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const t = dictionary[locale];

  const [email, setEmail] = React.useState("");
  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;
  const waClean = settings.whatsappNumber.replace(/\D/g, "");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success(t.footer.subscribedMsg);
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="md:col-span-5">
            <h3 className="font-editorial text-2xl tracking-[0.12em] text-ink">
              {brandName}
            </h3>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-muted">
              {t.footer.newsletterTitle}
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex max-w-md items-stretch"
            >
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.footer.emailPlaceholder}
                className="border-e-0"
              />
              <Button type="submit" size="md" className="shrink-0">
                {t.footer.subscribe}
              </Button>
            </form>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink">
              {t.footer.navigation}
            </p>
            <ul className="space-y-2.5 text-xs text-ink-muted">
              <li>
                <Link href="/shop" className="hover:text-ink transition-colors">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=oud-oriental"
                  className="hover:text-ink transition-colors"
                >
                  {t.nav.collections}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=discovery-sets"
                  className="hover:text-ink transition-colors"
                >
                  {t.nav.discoverySets}
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-ink transition-colors">
                  {t.nav.ourStory}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-ink transition-colors">
                  {t.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-gold hover:text-ink transition-colors"
                >
                  {t.nav.admin}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="md:col-span-4">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink">
              {t.footer.concierge}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {t.footer.conciergeNote}
            </p>
            <a
              href={`https://wa.me/${waClean}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-xs font-medium text-ink hover:border-gold hover:text-gold transition-colors"
            >
              {t.footer.contactWa}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-ink-muted sm:flex-row sm:px-8">
          <span>{t.footer.copyright}</span>
          <span className="uppercase tracking-[0.12em]">{t.footer.builtBy}</span>
        </div>
      </div>
    </footer>
  );
}
