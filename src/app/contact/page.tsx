"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createContactFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { useStoreUI } from "@/store/use-store-ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RevealSection } from "@/components/ui/motion";
import { StoreShell } from "@/components/storefront/StoreShell";

export default function ContactPage() {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const t = dictionary[locale];

  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<{
    name?: string;
    phone?: string;
    email?: string;
    subject?: string;
    message?: string;
  }>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const siteConfig = settings.siteConfig;
  const waClean = settings.whatsappNumber.replace(/\D/g, "");
  const workingHours =
    locale === "ar" ? siteConfig.workingHoursAr : siteConfig.workingHoursEn;

  const validate = () => {
    const parsed = createContactFormSchema(locale).safeParse({
      name,
      phone,
      email,
      subject,
      message,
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
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.contact.sendFailedToast);
        return;
      }
      setSubmitted(true);
      toast.success(t.contact.sentTitle);
      setName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      toast.error(t.checkout.networkErrorToast);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StoreShell>
      {/* Header */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
            {t.contact.eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-ink sm:text-5xl">
            {t.contact.title}
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-ink-muted sm:text-sm">
            {t.contact.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Direct Channels & Branches (Driven from Site Settings) */}
          <RevealSection className="space-y-8 lg:col-span-5">
            <Card className="bg-surface p-6 sm:p-8">
              <h2 className="font-editorial text-2xl text-ink">
                {t.contact.directChannels}
              </h2>

              <div className="mt-6 space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {t.contact.phoneLabel}
                    </p>
                    <a
                      href={`tel:${siteConfig.contactPhone}`}
                      className="mt-0.5 block text-sm font-medium text-ink hover:text-gold"
                      dir="ltr"
                    >
                      {siteConfig.contactPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {t.contact.whatsappLabel}
                    </p>
                    <a
                      href={`https://wa.me/${waClean}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 block text-sm font-medium text-ink hover:text-gold"
                      dir="ltr"
                    >
                      +{waClean}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {t.contact.emailLabel}
                    </p>
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="mt-0.5 block text-sm font-medium text-ink hover:text-gold"
                    >
                      {siteConfig.contactEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {t.contact.hoursLabel}
                    </p>
                    <p className="mt-0.5 text-sm text-ink">{workingHours}</p>
                  </div>
                </div>
              </div>

              {(siteConfig.socialLinks?.instagram ||
                siteConfig.socialLinks?.facebook ||
                siteConfig.socialLinks?.tiktok) && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="mb-3 text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    {t.contact.socialLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {siteConfig.socialLinks.instagram && (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={siteConfig.socialLinks.instagram}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t.socials.instagram}
                        </a>
                      </Button>
                    )}
                    {siteConfig.socialLinks.facebook && (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={siteConfig.socialLinks.facebook}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t.socials.facebook}
                        </a>
                      </Button>
                    )}
                    {siteConfig.socialLinks.tiktok && (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={siteConfig.socialLinks.tiktok}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t.socials.tiktok}
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Branches */}
            {siteConfig.branches && siteConfig.branches.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-editorial text-2xl text-ink">
                  {t.contact.branchesTitle}
                </h2>
                {siteConfig.branches.map((branch) => (
                  <Card key={branch.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" />
                        <div>
                          <h3 className="font-editorial text-xl text-ink">
                            {locale === "ar" ? branch.nameAr : branch.nameEn}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                            {locale === "ar"
                              ? branch.addressAr
                              : branch.addressEn}
                          </p>
                          {branch.phone && (
                            <p
                              className="mt-1.5 text-xs font-medium text-ink"
                              dir="ltr"
                            >
                              {branch.phone}
                            </p>
                          )}
                        </div>
                      </div>
                      {branch.mapUrl && (
                        <a
                          href={branch.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-gold hover:underline"
                        >
                          {t.contact.viewOnMap}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </RevealSection>

          {/* Right: Contact Form */}
          <RevealSection delay={0.1} className="lg:col-span-7">
            <Card className="p-6 sm:p-10">
              <h2 className="font-editorial text-3xl text-ink">
                {t.contact.formTitle}
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                {t.contact.formSubtitle}
              </p>

              {submitted ? (
                <div className="mt-8 border border-gold/50 bg-surface p-8 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-gold" />
                  <h3 className="mt-4 font-editorial text-2xl text-ink">
                    {t.contact.sentTitle}
                  </h3>
                  <p className="mt-2 text-xs text-ink-muted">
                    {t.contact.sentBody}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-6"
                    onClick={() => setSubmitted(false)}
                  >
                    {t.contact.sendAnother}
                  </Button>
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-5"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="contact-name" className="mb-1.5">
                        {t.contact.nameLabel} *
                      </Label>
                      <Input
                        id="contact-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name)
                            setErrors({ ...errors, name: undefined });
                        }}
                        placeholder={t.contact.namePlaceholder}
                        className={cn(errors.name && "border-danger")}
                      />
                      {errors.name && (
                        <p className="mt-1 text-[11px] text-danger">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="contact-phone" className="mb-1.5">
                        {t.contact.phoneFieldLabel}
                      </Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone)
                            setErrors({ ...errors, phone: undefined });
                        }}
                        placeholder="+20 100 234 5678"
                        className={cn(errors.phone && "border-danger")}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-[11px] text-danger">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="contact-email" className="mb-1.5">
                        {t.contact.emailFieldLabel} *
                      </Label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email)
                            setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="name@example.com"
                        className={cn(errors.email && "border-danger")}
                      />
                      {errors.email && (
                        <p className="mt-1 text-[11px] text-danger">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="contact-subject" className="mb-1.5">
                        {t.contact.subjectLabel}
                      </Label>
                      <Input
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={t.contact.subjectPlaceholder}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="contact-message" className="mb-1.5">
                      {t.contact.messageLabel} *
                    </Label>
                    <Textarea
                      id="contact-message"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message)
                          setErrors({ ...errors, message: undefined });
                      }}
                      placeholder={t.contact.messagePlaceholder}
                      className={cn(
                        "min-h-[140px]",
                        errors.message && "border-danger"
                      )}
                    />
                    {errors.message && (
                      <p className="mt-1 text-[11px] text-danger">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? t.contact.sendingBtn : t.contact.sendBtn}
                  </Button>
                </form>
              )}
            </Card>
          </RevealSection>
        </div>
      </section>
    </StoreShell>
  );
}
