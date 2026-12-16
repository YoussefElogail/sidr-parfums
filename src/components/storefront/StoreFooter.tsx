"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createNewsletterFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function StoreFooter() {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const t = dictionary[locale];

  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const brandName = locale === "ar" ? settings.brandNameAr : settings.brandNameEn;
  const logoSrc = settings.logoUrl || "/images/sidr-logo.svg";
  const waClean = settings.whatsappNumber.replace(/\D/g, "");
  const primaryBranch = settings.siteConfig?.branches?.[0];
  const socialLinks = settings.siteConfig?.socialLinks;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createNewsletterFormSchema(locale).safeParse({ email });
    if (!parsed.success) {
      setEmailError(
        formatZodFieldErrors(parsed.error).email ?? t.validation.invalidEmail
      );
      return;
    }
    setEmailError(null);
    toast.success(t.footer.subscribedMsg);
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt={brandName}
                className="h-9 w-9 object-contain"
              />
              <h3 className="font-editorial text-2xl tracking-[0.12em] text-ink">
                {brandName}
              </h3>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-muted">
              {t.footer.newsletterTitle}
            </p>
            <form
              noValidate
              onSubmit={handleSubscribe}
              className="mt-5 max-w-md space-y-1.5"
            >
              <div className="flex items-stretch">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder={t.footer.emailPlaceholder}
                  className={cn("border-e-0", emailError && "border-danger")}
                />
                <Button type="submit" size="md" className="shrink-0">
                  {t.footer.subscribe}
                </Button>
              </div>
              {emailError && (
                <p className="text-[11px] text-danger">{emailError}</p>
              )}
            </form>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink">
              {t.footer.navigation}
            </p>
            <ul className="space-y-2.5 text-xs text-ink-muted">
              <li>
                <Link href="/shop" className="transition-colors hover:text-ink">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?offers=true"
                  className="transition-colors hover:text-gold text-gold"
                >
                  {t.nav.offers}
                </Link>
              </li>
              <li>
                <Link href="/story" className="transition-colors hover:text-ink">
                  {t.nav.ourStory}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-ink"
                >
                  {t.nav.contactUs}
                </Link>
              </li>
              <li>
                <Link href="/track" className="transition-colors hover:text-ink">
                  {t.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-gold transition-colors hover:text-ink"
                >
                  {t.nav.admin}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="md:col-span-4 space-y-3">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink">
              {t.footer.concierge}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {t.footer.conciergeNote}
            </p>
            {primaryBranch && (
              <p className="flex items-start gap-1.5 text-xs text-ink-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <span>
                  {locale === "ar"
                    ? primaryBranch.addressAr
                    : primaryBranch.addressEn}
                </span>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={`https://wa.me/${waClean}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-xs font-medium text-ink transition-colors hover:border-gold hover:text-gold"
              >
                {t.footer.contactWa}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              {socialLinks?.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-ink-muted transition-colors hover:text-gold"
                >
                  {t.socials.instagram}
                </a>
              )}
              {socialLinks?.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-ink-muted transition-colors hover:text-gold"
                >
                  {t.socials.facebook}
                </a>
              )}
              {socialLinks?.tiktok && (
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-ink-muted transition-colors hover:text-gold"
                >
                  {t.socials.tiktok}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-ink-muted sm:flex-row sm:px-8">
          <span>{t.footer.copyright}</span>
          <a
            href="https://north-code-web.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-ink hover:text-gold transition-colors"
          >
            {t.footer.builtBy}
            <ArrowUpRight className="h-3 w-3 text-gold" />
          </a>
        </div>
      </div>
    </footer>
  );
}
