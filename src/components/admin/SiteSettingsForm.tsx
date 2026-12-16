"use client";

import * as React from "react";
import { Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createSiteSettingsFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import type {
  CurrencyCode,
  Locale,
  SiteConfig,
  StoreBranch,
  StoreSettingsDTO,
} from "@/types/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { uploadAdminImage } from "./image-upload-helper";

interface SiteSettingsFormProps {
  locale: Locale;
  settings: StoreSettingsDTO;
  onUpdated: (next: StoreSettingsDTO) => void;
}

export function SiteSettingsForm({
  locale,
  settings,
  onUpdated,
}: SiteSettingsFormProps) {
  const t = dictionary[locale];
  const logoInputRef = React.useRef<HTMLInputElement>(null);

  const [brandNameEn, setBrandNameEn] = React.useState(settings.brandNameEn);
  const [brandNameAr, setBrandNameAr] = React.useState(settings.brandNameAr);
  const [taglineEn, setTaglineEn] = React.useState(settings.taglineEn);
  const [taglineAr, setTaglineAr] = React.useState(settings.taglineAr);
  const [announcementEn, setAnnouncementEn] = React.useState(
    settings.announcementEn
  );
  const [announcementAr, setAnnouncementAr] = React.useState(
    settings.announcementAr
  );
  const [logoUrl, setLogoUrl] = React.useState(
    settings.logoUrl || "/images/sidr-logo.svg"
  );

  const [defaultCurrency, setDefaultCurrency] = React.useState<CurrencyCode>(
    settings.defaultCurrency
  );
  const [sarRate, setSarRate] = React.useState(
    String(settings.currencyRates.SAR)
  );
  const [aedRate, setAedRate] = React.useState(
    String(settings.currencyRates.AED)
  );
  const [whatsappNumber, setWhatsappNumber] = React.useState(
    settings.whatsappNumber
  );
  const [instapayHandle, setInstapayHandle] = React.useState(
    settings.instapayHandle
  );
  const [freeShippingMin, setFreeShippingMin] = React.useState(
    String(settings.freeShippingMin)
  );
  const [shippingFees, setShippingFees] = React.useState({
    EG: String(settings.shippingFees.EG ?? 75),
    SA: String(settings.shippingFees.SA ?? 380),
    AE: String(settings.shippingFees.AE ?? 380),
    KW: String(settings.shippingFees.KW ?? 450),
    QA: String(settings.shippingFees.QA ?? 420),
  });

  const [siteConfig, setSiteConfig] = React.useState<SiteConfig>(
    settings.siteConfig
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploadingLogo, setUploadingLogo] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setBrandNameEn(settings.brandNameEn);
    setBrandNameAr(settings.brandNameAr);
    setTaglineEn(settings.taglineEn);
    setTaglineAr(settings.taglineAr);
    setAnnouncementEn(settings.announcementEn);
    setAnnouncementAr(settings.announcementAr);
    setLogoUrl(settings.logoUrl || "/images/sidr-logo.svg");
    setDefaultCurrency(settings.defaultCurrency);
    setSarRate(String(settings.currencyRates.SAR));
    setAedRate(String(settings.currencyRates.AED));
    setWhatsappNumber(settings.whatsappNumber);
    setInstapayHandle(settings.instapayHandle);
    setFreeShippingMin(String(settings.freeShippingMin));
    setShippingFees({
      EG: String(settings.shippingFees.EG ?? 75),
      SA: String(settings.shippingFees.SA ?? 380),
      AE: String(settings.shippingFees.AE ?? 380),
      KW: String(settings.shippingFees.KW ?? 450),
      QA: String(settings.shippingFees.QA ?? 420),
    });
    setSiteConfig(settings.siteConfig);
  }, [settings]);

  const clearErr = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleLocaleEnabled = (target: Locale) => {
    const exists = siteConfig.enabledLocales.includes(target);
    if (exists && siteConfig.enabledLocales.length === 1) return;
    const next = exists
      ? siteConfig.enabledLocales.filter((l) => l !== target)
      : [...siteConfig.enabledLocales, target];
    setSiteConfig({
      ...siteConfig,
      enabledLocales: next,
      defaultLocale: next.includes(siteConfig.defaultLocale)
        ? siteConfig.defaultLocale
        : next[0],
    });
  };

  const toggleCurrencyEnabled = (target: CurrencyCode) => {
    const exists = siteConfig.enabledCurrencies.includes(target);
    if (exists && siteConfig.enabledCurrencies.length === 1) return;
    const next = exists
      ? siteConfig.enabledCurrencies.filter((c) => c !== target)
      : [...siteConfig.enabledCurrencies, target];
    if (!next.includes(defaultCurrency)) {
      setDefaultCurrency(next[0]);
    }
    setSiteConfig({ ...siteConfig, enabledCurrencies: next });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadAdminImage(file);
      setLogoUrl(url);
      toast.success(t.admin.toastUploaded);
    } catch {
      toast.error(t.admin.toastUploadFailed);
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const updateBranch = (idx: number, patch: Partial<StoreBranch>) => {
    setSiteConfig((prev) => ({
      ...prev,
      branches: prev.branches.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWa = whatsappNumber.replace(/\D/g, "");
    const schema = createSiteSettingsFormSchema(locale);
    const parsed = schema.safeParse({
      brandNameEn,
      brandNameAr,
      taglineEn,
      taglineAr,
      announcementEn,
      announcementAr,
      whatsappNumber: cleanWa,
      instapayHandle,
      sarRate,
      aedRate,
      freeShippingMin,
      shippingEG: shippingFees.EG,
      shippingSA: shippingFees.SA,
      shippingAE: shippingFees.AE,
      shippingKW: shippingFees.KW,
      shippingQA: shippingFees.QA,
      contactEmail: siteConfig.contactEmail,
      defaultLowStockThreshold: siteConfig.defaultLowStockThreshold,
      branches: siteConfig.branches,
    });

    if (!parsed.success) {
      setErrors(formatZodFieldErrors(parsed.error));
      toast.error(t.validation.checkFields);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandNameEn: parsed.data.brandNameEn,
          brandNameAr: parsed.data.brandNameAr,
          taglineEn: parsed.data.taglineEn,
          taglineAr: parsed.data.taglineAr,
          announcementEn: parsed.data.announcementEn,
          announcementAr: parsed.data.announcementAr,
          logoUrl: logoUrl.trim() || "/images/sidr-logo.svg",
          defaultCurrency,
          currencyRates: {
            EGP: 1,
            SAR: parsed.data.sarRate,
            AED: parsed.data.aedRate,
          },
          whatsappNumber: parsed.data.whatsappNumber,
          instapayHandle: parsed.data.instapayHandle,
          freeShippingMin: parsed.data.freeShippingMin,
          shippingFees: {
            EG: parsed.data.shippingEG,
            SA: parsed.data.shippingSA,
            AE: parsed.data.shippingAE,
            KW: parsed.data.shippingKW,
            QA: parsed.data.shippingQA,
          },
          siteConfig,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
        return;
      }
      onUpdated(json.data as StoreSettingsDTO);
      toast.success(t.admin.toastSettingsSaved);
    } catch {
      toast.error(t.admin.toastSaveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSave} className="w-full space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="font-editorial text-2xl text-ink">
          {t.admin.settingsTitle}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">{t.admin.settingsSubtitle}</p>
      </div>

      {/* 1. Identity & Logo */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionIdentity}
        </p>

        <div className="flex flex-wrap items-center gap-5 border border-border bg-surface/40 p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-border bg-canvas p-2">
            <img
              src={logoUrl || "/images/sidr-logo.svg"}
              alt={brandNameEn}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-[220px] flex-1 space-y-2">
            <Label>{t.admin.logoLabel}</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="/images/sidr-logo.svg"
                dir="ltr"
                className="min-w-[180px] flex-1"
              />
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {uploadingLogo ? t.admin.uploading : t.admin.uploadLogo}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => setLogoUrl("/images/sidr-logo.svg")}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.admin.resetLogo}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5">{t.admin.brandNameEn}</Label>
            <Input
              value={brandNameEn}
              onChange={(e) => {
                setBrandNameEn(e.target.value);
                clearErr("brandNameEn");
              }}
              className={cn(errors.brandNameEn && "border-danger")}
            />
            {errors.brandNameEn && (
              <p className="mt-1 text-[11px] text-danger">{errors.brandNameEn}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.brandNameAr}</Label>
            <Input
              value={brandNameAr}
              onChange={(e) => {
                setBrandNameAr(e.target.value);
                clearErr("brandNameAr");
              }}
              className={cn(errors.brandNameAr && "border-danger")}
            />
            {errors.brandNameAr && (
              <p className="mt-1 text-[11px] text-danger">{errors.brandNameAr}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.taglineEn}</Label>
            <Input
              value={taglineEn}
              onChange={(e) => {
                setTaglineEn(e.target.value);
                clearErr("taglineEn");
              }}
              className={cn(errors.taglineEn && "border-danger")}
            />
            {errors.taglineEn && (
              <p className="mt-1 text-[11px] text-danger">{errors.taglineEn}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.taglineAr}</Label>
            <Input
              value={taglineAr}
              onChange={(e) => {
                setTaglineAr(e.target.value);
                clearErr("taglineAr");
              }}
              className={cn(errors.taglineAr && "border-danger")}
            />
            {errors.taglineAr && (
              <p className="mt-1 text-[11px] text-danger">{errors.taglineAr}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.announcementEn}</Label>
            <Input
              value={announcementEn}
              onChange={(e) => {
                setAnnouncementEn(e.target.value);
                clearErr("announcementEn");
              }}
              className={cn(errors.announcementEn && "border-danger")}
            />
            {errors.announcementEn && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.announcementEn}
              </p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.announcementAr}</Label>
            <Input
              value={announcementAr}
              onChange={(e) => {
                setAnnouncementAr(e.target.value);
                clearErr("announcementAr");
              }}
              className={cn(errors.announcementAr && "border-danger")}
            />
            {errors.announcementAr && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.announcementAr}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* 2. Languages & Currencies */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionLocalization}
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-3 border border-border p-4">
            <Label>{t.admin.enabledLocalesLabel}</Label>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-ink">{t.admin.localeArabic}</span>
              <Switch
                checked={siteConfig.enabledLocales.includes("ar")}
                onCheckedChange={() => toggleLocaleEnabled("ar")}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink">{t.admin.localeEnglish}</span>
              <Switch
                checked={siteConfig.enabledLocales.includes("en")}
                onCheckedChange={() => toggleLocaleEnabled("en")}
              />
            </div>
            <div className="pt-2">
              <Label className="mb-1.5">{t.admin.defaultLocaleLabel}</Label>
              <Select
                value={siteConfig.defaultLocale}
                onValueChange={(v) =>
                  setSiteConfig({ ...siteConfig, defaultLocale: v as Locale })
                }
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {siteConfig.enabledLocales.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc === "ar" ? t.admin.localeArabic : t.admin.localeEnglish}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 border border-border p-4">
            <Label>{t.admin.enabledCurrenciesLabel}</Label>
            {(["EGP", "SAR", "AED"] as CurrencyCode[]).map((cur) => (
              <div key={cur} className="flex items-center justify-between">
                <span className="text-xs text-ink">{cur}</span>
                <Switch
                  checked={siteConfig.enabledCurrencies.includes(cur)}
                  onCheckedChange={() => toggleCurrencyEnabled(cur)}
                />
              </div>
            ))}
            <div className="pt-2">
              <Label className="mb-1.5">{t.admin.defaultCurrencyLabel}</Label>
              <Select
                value={defaultCurrency}
                onValueChange={(v) => setDefaultCurrency(v as CurrencyCode)}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {siteConfig.enabledCurrencies.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5">{t.admin.sarRateLabel}</Label>
            <Input
              type="number"
              step="0.001"
              value={sarRate}
              onChange={(e) => {
                setSarRate(e.target.value);
                clearErr("sarRate");
              }}
              className={cn(errors.sarRate && "border-danger")}
            />
            {errors.sarRate && (
              <p className="mt-1 text-[11px] text-danger">{errors.sarRate}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.aedRateLabel}</Label>
            <Input
              type="number"
              step="0.001"
              value={aedRate}
              onChange={(e) => {
                setAedRate(e.target.value);
                clearErr("aedRate");
              }}
              className={cn(errors.aedRate && "border-danger")}
            />
            {errors.aedRate && (
              <p className="mt-1 text-[11px] text-danger">{errors.aedRate}</p>
            )}
          </div>
        </div>
      </Card>

      {/* 3. Contact Details, Social Links & Branches */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionContact}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5">{t.admin.contactPhoneLabel}</Label>
            <Input
              value={siteConfig.contactPhone}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, contactPhone: e.target.value })
              }
              dir="ltr"
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.whatsappLabel}</Label>
            <Input
              value={whatsappNumber}
              onChange={(e) => {
                setWhatsappNumber(e.target.value);
                clearErr("whatsappNumber");
              }}
              dir="ltr"
              className={cn(errors.whatsappNumber && "border-danger")}
            />
            {errors.whatsappNumber && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.whatsappNumber}
              </p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.contactEmailLabel}</Label>
            <Input
              type="email"
              value={siteConfig.contactEmail}
              onChange={(e) => {
                setSiteConfig({ ...siteConfig, contactEmail: e.target.value });
                clearErr("contactEmail");
              }}
              dir="ltr"
              className={cn(errors.contactEmail && "border-danger")}
            />
            {errors.contactEmail && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.contactEmail}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5">{t.admin.workingHoursEnLabel}</Label>
            <Input
              value={siteConfig.workingHoursEn}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, workingHoursEn: e.target.value })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.workingHoursArLabel}</Label>
            <Input
              value={siteConfig.workingHoursAr}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, workingHoursAr: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5">{t.admin.instagramLabel}</Label>
            <Input
              value={siteConfig.socialLinks.instagram ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  socialLinks: {
                    ...siteConfig.socialLinks,
                    instagram: e.target.value,
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.facebookLabel}</Label>
            <Input
              value={siteConfig.socialLinks.facebook ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  socialLinks: {
                    ...siteConfig.socialLinks,
                    facebook: e.target.value,
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.tiktokLabel}</Label>
            <Input
              value={siteConfig.socialLinks.tiktok ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  socialLinks: {
                    ...siteConfig.socialLinks,
                    tiktok: e.target.value,
                  },
                })
              }
            />
          </div>
        </div>

        {/* Branches Editor */}
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <Label>{t.admin.branchesTitle}</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSiteConfig((prev) => ({
                  ...prev,
                  branches: [
                    ...prev.branches,
                    {
                      id: `branch-${Date.now()}`,
                      nameEn: t.admin.newBranchDefaultNameEn,
                      nameAr: t.admin.newBranchDefaultNameAr,
                      addressEn: t.admin.newBranchDefaultAddrEn,
                      addressAr: t.admin.newBranchDefaultAddrAr,
                      phone: "",
                      mapUrl: "",
                    },
                  ],
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" />
              {t.admin.addBranch}
            </Button>
          </div>

          <div className="space-y-3">
            {siteConfig.branches.map((branch, idx) => (
              <div
                key={branch.id}
                className="grid grid-cols-1 gap-3 border border-border bg-surface/40 p-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div>
                  <Label className="mb-1 text-[9px]">{t.admin.branchNameEn}</Label>
                  <Input
                    value={branch.nameEn}
                    onChange={(e) => {
                      updateBranch(idx, { nameEn: e.target.value });
                      clearErr(`branches.${idx}.nameEn`);
                    }}
                    className={cn(
                      errors[`branches.${idx}.nameEn`] && "border-danger"
                    )}
                  />
                  {errors[`branches.${idx}.nameEn`] && (
                    <p className="mt-1 text-[11px] text-danger">
                      {errors[`branches.${idx}.nameEn`]}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1 text-[9px]">{t.admin.branchNameAr}</Label>
                  <Input
                    value={branch.nameAr}
                    onChange={(e) => {
                      updateBranch(idx, { nameAr: e.target.value });
                      clearErr(`branches.${idx}.nameAr`);
                    }}
                    className={cn(
                      errors[`branches.${idx}.nameAr`] && "border-danger"
                    )}
                  />
                  {errors[`branches.${idx}.nameAr`] && (
                    <p className="mt-1 text-[11px] text-danger">
                      {errors[`branches.${idx}.nameAr`]}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1 text-[9px]">{t.admin.branchPhone}</Label>
                  <Input
                    value={branch.phone ?? ""}
                    dir="ltr"
                    onChange={(e) =>
                      updateBranch(idx, { phone: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1 text-[9px]">
                    {t.admin.branchAddressEn}
                  </Label>
                  <Input
                    value={branch.addressEn}
                    onChange={(e) => {
                      updateBranch(idx, { addressEn: e.target.value });
                      clearErr(`branches.${idx}.addressEn`);
                    }}
                    className={cn(
                      errors[`branches.${idx}.addressEn`] && "border-danger"
                    )}
                  />
                  {errors[`branches.${idx}.addressEn`] && (
                    <p className="mt-1 text-[11px] text-danger">
                      {errors[`branches.${idx}.addressEn`]}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="mb-1 text-[9px]">
                    {t.admin.branchAddressAr}
                  </Label>
                  <Input
                    value={branch.addressAr}
                    onChange={(e) => {
                      updateBranch(idx, { addressAr: e.target.value });
                      clearErr(`branches.${idx}.addressAr`);
                    }}
                    className={cn(
                      errors[`branches.${idx}.addressAr`] && "border-danger"
                    )}
                  />
                  {errors[`branches.${idx}.addressAr`] && (
                    <p className="mt-1 text-[11px] text-danger">
                      {errors[`branches.${idx}.addressAr`]}
                    </p>
                  )}
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Label className="mb-1 text-[9px]">
                      {t.admin.branchMapUrl}
                    </Label>
                    <Input
                      value={branch.mapUrl ?? ""}
                      dir="ltr"
                      onChange={(e) =>
                        updateBranch(idx, { mapUrl: e.target.value })
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-danger"
                    onClick={() =>
                      setSiteConfig((prev) => ({
                        ...prev,
                        branches: prev.branches.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 4. Payment Toggles & Shipping */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionPayments}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              { key: "COD", label: t.admin.enableCod },
              { key: "INSTAPAY", label: t.admin.enableInstapay },
              { key: "WHATSAPP", label: t.admin.enableWhatsapp },
            ] as const
          ).map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between gap-2 border border-border px-3.5 py-2.5"
            >
              <span className="text-xs text-ink">{label}</span>
              <Switch
                checked={siteConfig.enabledPayments[key]}
                onCheckedChange={(checked) => {
                  const next = {
                    ...siteConfig.enabledPayments,
                    [key]: checked,
                  };
                  if (!next.COD && !next.INSTAPAY && !next.WHATSAPP) return;
                  setSiteConfig({ ...siteConfig, enabledPayments: next });
                }}
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5">{t.admin.instapayHandleLabel}</Label>
            <Input
              value={instapayHandle}
              dir="ltr"
              onChange={(e) => {
                setInstapayHandle(e.target.value);
                clearErr("instapayHandle");
              }}
              className={cn(errors.instapayHandle && "border-danger")}
            />
            {errors.instapayHandle && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.instapayHandle}
              </p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.vodafoneCashLabel}</Label>
            <Input
              value={siteConfig.vodafoneCashNumber ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  vodafoneCashNumber: e.target.value,
                })
              }
              placeholder="010xxxxxxxx"
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.freeShippingThreshold}</Label>
            <Input
              type="number"
              value={freeShippingMin}
              onChange={(e) => {
                setFreeShippingMin(e.target.value);
                clearErr("freeShippingMin");
              }}
              className={cn(errors.freeShippingMin && "border-danger")}
            />
            {errors.freeShippingMin && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.freeShippingMin}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {(
            [
              { code: "EG", label: t.admin.egShippingLabel, errKey: "shippingEG" },
              { code: "SA", label: t.admin.saShippingLabel, errKey: "shippingSA" },
              { code: "AE", label: t.admin.aeShippingLabel, errKey: "shippingAE" },
              { code: "KW", label: t.admin.kwShippingLabel, errKey: "shippingKW" },
              { code: "QA", label: t.admin.qaShippingLabel, errKey: "shippingQA" },
            ] as const
          ).map(({ code, label, errKey }) => (
            <div key={code}>
              <Label className="mb-1.5">{label}</Label>
              <Input
                type="number"
                value={shippingFees[code]}
                onChange={(e) => {
                  setShippingFees({ ...shippingFees, [code]: e.target.value });
                  clearErr(errKey);
                }}
                className={cn(errors[errKey] && "border-danger")}
              />
              {errors[errKey] && (
                <p className="mt-1 text-[11px] text-danger">{errors[errKey]}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* 5. Inventory Alerts & Tracking Pixels */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionInventory}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5">{t.admin.defaultThresholdLabel}</Label>
            <Input
              type="number"
              min="0"
              value={siteConfig.defaultLowStockThreshold}
              onChange={(e) => {
                setSiteConfig({
                  ...siteConfig,
                  defaultLowStockThreshold: Number(e.target.value) || 0,
                });
                clearErr("defaultLowStockThreshold");
              }}
              className={cn(errors.defaultLowStockThreshold && "border-danger")}
            />
            {errors.defaultLowStockThreshold && (
              <p className="mt-1 text-[11px] text-danger">
                {errors.defaultLowStockThreshold}
              </p>
            )}
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.metaPixelLabel}</Label>
            <Input
              value={siteConfig.metaPixelId ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, metaPixelId: e.target.value })
              }
              placeholder="123456789012345"
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.gaIdLabel}</Label>
            <Input
              value={siteConfig.googleAnalyticsId ?? ""}
              dir="ltr"
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  googleAnalyticsId: e.target.value,
                })
              }
              placeholder="G-XXXXXXXXXX"
            />
          </div>
        </div>
      </Card>

      {/* 6. Buy 2 Get 1 Free Offer */}
      <Card className="w-full space-y-5 bg-surface-pure p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
          {t.admin.sectionOffers}
        </p>

        <div className="flex items-center justify-between border border-border px-4 py-3">
          <div>
            <p className="text-xs font-medium text-ink">
              {t.admin.enableBuy2Get1}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {t.admin.buy2Get1Hint}
            </p>
          </div>
          <Switch
            checked={Boolean(siteConfig.buy2Get1Offer?.enabled)}
            onCheckedChange={(v) =>
              setSiteConfig({
                ...siteConfig,
                buy2Get1Offer: {
                  enabled: v,
                  titleAr:
                    siteConfig.buy2Get1Offer?.titleAr ??
                    "اشترِ ٢ واحصل على ١ هدية",
                  titleEn:
                    siteConfig.buy2Get1Offer?.titleEn ?? "Buy 2 Get 1 Free",
                  subtitleAr:
                    siteConfig.buy2Get1Offer?.subtitleAr ??
                    "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً.",
                  subtitleEn:
                    siteConfig.buy2Get1Offer?.subtitleEn ??
                    "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically.",
                },
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5">{t.admin.buy2Get1TitleEn}</Label>
            <Input
              value={siteConfig.buy2Get1Offer?.titleEn ?? "Buy 2 Get 1 Free"}
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  buy2Get1Offer: {
                    enabled: Boolean(siteConfig.buy2Get1Offer?.enabled),
                    titleAr:
                      siteConfig.buy2Get1Offer?.titleAr ??
                      "اشترِ ٢ واحصل على ١ هدية",
                    titleEn: e.target.value,
                    subtitleAr:
                      siteConfig.buy2Get1Offer?.subtitleAr ??
                      "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً.",
                    subtitleEn:
                      siteConfig.buy2Get1Offer?.subtitleEn ??
                      "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically.",
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.buy2Get1TitleAr}</Label>
            <Input
              value={
                siteConfig.buy2Get1Offer?.titleAr ??
                "اشترِ ٢ واحصل على ١ هدية"
              }
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  buy2Get1Offer: {
                    enabled: Boolean(siteConfig.buy2Get1Offer?.enabled),
                    titleAr: e.target.value,
                    titleEn:
                      siteConfig.buy2Get1Offer?.titleEn ?? "Buy 2 Get 1 Free",
                    subtitleAr:
                      siteConfig.buy2Get1Offer?.subtitleAr ??
                      "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً.",
                    subtitleEn:
                      siteConfig.buy2Get1Offer?.subtitleEn ??
                      "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically.",
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.buy2Get1SubEn}</Label>
            <Input
              value={
                siteConfig.buy2Get1Offer?.subtitleEn ??
                "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically."
              }
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  buy2Get1Offer: {
                    enabled: Boolean(siteConfig.buy2Get1Offer?.enabled),
                    titleAr:
                      siteConfig.buy2Get1Offer?.titleAr ??
                      "اشترِ ٢ واحصل على ١ هدية",
                    titleEn:
                      siteConfig.buy2Get1Offer?.titleEn ?? "Buy 2 Get 1 Free",
                    subtitleAr:
                      siteConfig.buy2Get1Offer?.subtitleAr ??
                      "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً.",
                    subtitleEn: e.target.value,
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="mb-1.5">{t.admin.buy2Get1SubAr}</Label>
            <Input
              value={
                siteConfig.buy2Get1Offer?.subtitleAr ??
                "أضف ٣ عطور إلى الحقيبة وسيتم خصم العطر الأقل سعراً تلقائياً."
              }
              onChange={(e) =>
                setSiteConfig({
                  ...siteConfig,
                  buy2Get1Offer: {
                    enabled: Boolean(siteConfig.buy2Get1Offer?.enabled),
                    titleAr:
                      siteConfig.buy2Get1Offer?.titleAr ??
                      "اشترِ ٢ واحصل على ١ هدية",
                    titleEn:
                      siteConfig.buy2Get1Offer?.titleEn ?? "Buy 2 Get 1 Free",
                    subtitleAr: e.target.value,
                    subtitleEn:
                      siteConfig.buy2Get1Offer?.subtitleEn ??
                      "Add any 3 fragrances to your bag and the lowest-priced bottle becomes free automatically.",
                  },
                })
              }
            />
          </div>
        </div>
      </Card>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? t.admin.savingSettings : t.admin.saveSettingsBtn}
      </Button>
    </form>
  );
}
