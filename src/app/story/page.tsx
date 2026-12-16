"use client";

import Link from "next/link";
import { dictionary } from "@/lib/i18n/dictionaries";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { RevealSection } from "@/components/ui/motion";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function StoryPage() {
  const locale = useStoreUI((s) => s.locale);
  const t = dictionary[locale];

  return (
    <StoreShell>
      <section className="border-b border-border bg-canvas py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <RevealSection className="lg:col-span-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                {t.home.atelierEyebrow}
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-normal leading-tight text-ink sm:text-6xl">
                {t.home.atelierTitle}
              </h1>
              <p className="mt-6 text-sm leading-relaxed text-ink-muted sm:text-base">
                {t.home.atelierBody1}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                {t.home.atelierBody2}
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 border-y border-border py-6">
                <div>
                  <p className="font-editorial text-3xl text-ink">
                    {locale === "ar" ? "٣٢٪" : "32%"}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {locale === "ar" ? "تركيز الخلاصة" : "Extrait Oil"}
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl text-ink">
                    {locale === "ar" ? "٦ أسابيع" : "6 Wks"}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {locale === "ar" ? "تعتيق بارد" : "Cold Maceration"}
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl text-ink">
                    {locale === "ar" ? "القاهرة" : "Cairo"}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {locale === "ar" ? "تعبئة يدوية" : "Hand-Poured"}
                  </p>
                </div>
              </div>

              <Button asChild size="lg" className="mt-8">
                <Link href="/shop">{t.hero.cta}</Link>
              </Button>
            </RevealSection>

            <RevealSection delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="aspect-[4/5] overflow-hidden border border-border bg-surface">
                  <img
                    src="/images/atelier-craft.jpg"
                    alt={t.home.atelierTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="aspect-[4/5] overflow-hidden border border-border bg-surface sm:mt-8">
                  <img
                    src="/images/atelier.jpg"
                    alt={
                      locale === "ar"
                        ? "مكونات طبيعية نادرة في أتيليه سدر"
                        : "Rare botanical resins in Sidr Atelier"
                    }
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
