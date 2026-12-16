"use client";

import * as React from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createAdminProductFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import type {
  AudienceType,
  CategoryDTO,
  Locale,
  ProductDTO,
  SeasonType,
  TimeOfDayType,
} from "@/types/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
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

interface VariantFormRow {
  label: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stockQty: string;
  lowStockThreshold: string;
}

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  categories: CategoryDTO[];
  editingProduct: ProductDTO | null;
  defaultLowStockThreshold: number;
  onSaved: () => void;
}

function makeDefaultVariant(threshold: number): VariantFormRow {
  return {
    label: "55ml",
    sku: "",
    price: "900",
    compareAtPrice: "",
    stockQty: "15",
    lowStockThreshold: String(threshold),
  };
}

export function ProductFormDialog({
  open,
  onOpenChange,
  locale,
  categories,
  editingProduct,
  defaultLowStockThreshold,
  onSaved,
}: ProductFormDialogProps) {
  const t = dictionary[locale];
  const isEdit = Boolean(editingProduct);

  const [categoryId, setCategoryId] = React.useState(
    categories[0]?.id ?? "cat-niche-perfumes"
  );
  const [audience, setAudience] = React.useState<AudienceType>("UNISEX");
  const [concentration, setConcentration] = React.useState("Extrait de Parfum");
  const [badge, setBadge] = React.useState<string>("New");
  const [isFeatured, setIsFeatured] = React.useState(true);
  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [subtitleEn, setSubtitleEn] = React.useState("");
  const [subtitleAr, setSubtitleAr] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [inspiredBy, setInspiredBy] = React.useState("");
  const [taglineEn, setTaglineEn] = React.useState("");
  const [taglineAr, setTaglineAr] = React.useState("");
  const [accordsEn, setAccordsEn] = React.useState("Amber, Woody, Warm Spicy");
  const [accordsAr, setAccordsAr] = React.useState("عنبري, خشبي, متبل دافئ");
  const [seasons, setSeasons] = React.useState<SeasonType[]>([
    "AUTUMN",
    "WINTER",
  ]);
  const [timeOfDay, setTimeOfDay] = React.useState<TimeOfDayType[]>([
    "DAY",
    "NIGHT",
  ]);
  const [occasionsEn, setOccasionsEn] = React.useState("Evening, Signature");
  const [occasionsAr, setOccasionsAr] = React.useState("سهرة, مناسبات");
  const [moodEn, setMoodEn] = React.useState("Bold, Confident");
  const [moodAr, setMoodAr] = React.useState("جريء, واثق");
  const [images, setImages] = React.useState<string[]>([
    "/images/products/royal-oud-1.jpg",
  ]);
  const [imageUrlInput, setImageUrlInput] = React.useState("");
  const [variants, setVariants] = React.useState<VariantFormRow[]>([
    makeDefaultVariant(defaultLowStockThreshold),
  ]);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingProduct) {
      setCategoryId(editingProduct.categoryId);
      setAudience(editingProduct.audience);
      setConcentration(editingProduct.concentration);
      setBadge(editingProduct.badge || "NONE");
      setIsFeatured(editingProduct.isFeatured);
      setNameEn(editingProduct.nameEn);
      setNameAr(editingProduct.nameAr);
      setSubtitleEn(editingProduct.subtitleEn);
      setSubtitleAr(editingProduct.subtitleAr);
      setDescriptionEn(editingProduct.descriptionEn);
      setDescriptionAr(editingProduct.descriptionAr);
      setInspiredBy(editingProduct.attributes?.inspiredBy ?? "");
      setTaglineEn(editingProduct.attributes?.taglineEn ?? "");
      setTaglineAr(editingProduct.attributes?.taglineAr ?? "");
      setAccordsEn((editingProduct.attributes?.accordsEn ?? []).join(", "));
      setAccordsAr((editingProduct.attributes?.accordsAr ?? []).join(", "));
      setSeasons(editingProduct.attributes?.seasons ?? ["AUTUMN", "WINTER"]);
      setTimeOfDay(editingProduct.attributes?.timeOfDay ?? ["DAY", "NIGHT"]);
      setOccasionsEn((editingProduct.attributes?.occasionsEn ?? []).join(", "));
      setOccasionsAr((editingProduct.attributes?.occasionsAr ?? []).join(", "));
      setMoodEn((editingProduct.attributes?.moodEn ?? []).join(", "));
      setMoodAr((editingProduct.attributes?.moodAr ?? []).join(", "));
      setImages(
        editingProduct.images.length > 0
          ? editingProduct.images
          : ["/images/products/royal-oud-1.jpg"]
      );
      setVariants(
        editingProduct.variants.map((v) => ({
          label: v.label,
          sku: v.sku,
          price: String(v.price),
          compareAtPrice: v.compareAtPrice ? String(v.compareAtPrice) : "",
          stockQty: String(v.stockQty),
          lowStockThreshold: String(
            v.lowStockThreshold ?? defaultLowStockThreshold
          ),
        }))
      );
    } else {
      setCategoryId(categories[0]?.id ?? "cat-niche-perfumes");
      setAudience("UNISEX");
      setConcentration("Extrait de Parfum");
      setBadge("New");
      setIsFeatured(true);
      setNameEn("");
      setNameAr("");
      setSubtitleEn("");
      setSubtitleAr("");
      setDescriptionEn("");
      setDescriptionAr("");
      setInspiredBy("");
      setTaglineEn("Bold. Spiced. Confident.");
      setTaglineAr("جريء. متبل. واثق.");
      setAccordsEn("Amber, Woody, Warm Spicy");
      setAccordsAr("عنبري, خشبي, متبل دافئ");
      setSeasons(["AUTUMN", "WINTER"]);
      setTimeOfDay(["DAY", "NIGHT"]);
      setOccasionsEn("Evening, Special Occasions");
      setOccasionsAr("موعد مسائي, المناسبات");
      setMoodEn("Bold, Confident");
      setMoodAr("جريء, واثق");
      setImages(["/images/products/royal-oud-1.jpg"]);
      setVariants([makeDefaultVariant(defaultLowStockThreshold)]);
    }
    setImageUrlInput("");
  }, [open, editingProduct, categories, defaultLowStockThreshold]);

  const clearErr = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setImages((prev) => [...prev, url]);
      clearErr("images");
      toast.success(t.admin.toastUploaded);
    } catch {
      toast.error(t.admin.toastUploadFailed);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    clearErr("images");
    setImageUrlInput("");
  };

  const updateVariant = (idx: number, patch: Partial<VariantFormRow>) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = createAdminProductFormSchema(locale);
    const parsed = schema.safeParse({
      categoryId,
      audience,
      concentration,
      nameEn,
      nameAr,
      subtitleEn,
      subtitleAr,
      descriptionEn,
      descriptionAr,
      images,
      variants,
    });

    if (!parsed.success) {
      setErrors(formatZodFieldErrors(parsed.error));
      toast.error(t.validation.checkFields);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const slugBase = parsed.data.nameEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const slug = editingProduct
        ? editingProduct.slug
        : `${slugBase || "fragrance"}-${Math.floor(100 + Math.random() * 899)}`;

      const payload = {
        categoryId: parsed.data.categoryId,
        ...(editingProduct ? {} : { slug }),
        nameEn: parsed.data.nameEn,
        nameAr: parsed.data.nameAr,
        subtitleEn:
          parsed.data.subtitleEn ||
          `${concentration} • ${t.shop.audiences[audience]}`,
        subtitleAr:
          parsed.data.subtitleAr ||
          `${concentration} • ${t.shop.audiences[audience]}`,
        descriptionEn: parsed.data.descriptionEn,
        descriptionAr: parsed.data.descriptionAr,
        concentration,
        badge: badge === "NONE" ? null : badge,
        audience,
        images: parsed.data.images,
        isFeatured,
        isActive: true,
        attributes: {
          ...(editingProduct?.attributes ?? {
            topNotesEn: ["Bergamot", "Saffron"],
            topNotesAr: ["برغموت", "زعفران"],
            heartNotesEn: ["Oud", "Rose"],
            heartNotesAr: ["عود", "ورد"],
            baseNotesEn: ["Amber", "Musk"],
            baseNotesAr: ["عنبر", "مسك"],
            longevityHours: 10,
            sillageScore: 85,
          }),
          inspiredBy: inspiredBy.trim() || undefined,
          taglineEn: taglineEn.trim() || undefined,
          taglineAr: taglineAr.trim() || undefined,
          accordsEn: accordsEn
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
          accordsAr: accordsAr
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
          seasons,
          timeOfDay,
          occasionsEn: occasionsEn
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
          occasionsAr: occasionsAr
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
          moodEn: moodEn
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
          moodAr: moodAr
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
        },
        variants: parsed.data.variants.map((v, idx) => ({
          label: v.label,
          sku:
            v.sku?.toUpperCase() ||
            `SDR-${(slugBase || "FRG").slice(0, 4).toUpperCase()}-${idx + 1}-${Math.floor(100 + Math.random() * 899)}`,
          price: v.price,
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
          sortOrder: idx + 1,
        })),
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
        return;
      }

      toast.success(
        isEdit ? t.admin.toastProductUpdated : t.admin.toastProductCreated
      );
      onOpenChange(false);
      onSaved();
    } catch {
      toast.error(t.admin.toastSaveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.admin.editFragrance : t.admin.addFragrance}
          </DialogTitle>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          {/* Category, Audience, Concentration, Badge */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label className="mb-1.5">{t.admin.prodCategory}</Label>
              <Select
                value={categoryId}
                onValueChange={(v) => {
                  setCategoryId(v);
                  clearErr("categoryId");
                }}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {locale === "ar" ? c.nameAr : c.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.prodAudience}</Label>
              <Select
                value={audience}
                onValueChange={(v) => setAudience(v as AudienceType)}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEN">{t.shop.audiences.MEN}</SelectItem>
                  <SelectItem value="WOMEN">{t.shop.audiences.WOMEN}</SelectItem>
                  <SelectItem value="UNISEX">{t.shop.audiences.UNISEX}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.prodConcentration}</Label>
              <Select
                value={concentration}
                onValueChange={setConcentration}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Extrait de Parfum">
                    {t.admin.concentrationExtrait}
                  </SelectItem>
                  <SelectItem value="Eau de Parfum">
                    {t.admin.concentrationEdp}
                  </SelectItem>
                  <SelectItem value="Discovery Collection">
                    {t.admin.concentrationDiscovery}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.prodBadge}</Label>
              <Select
                value={badge}
                onValueChange={setBadge}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">{t.admin.prodBadgeNone}</SelectItem>
                  <SelectItem value="Best Seller">
                    {t.admin.badgeBestSeller}
                  </SelectItem>
                  <SelectItem value="New">{t.admin.badgeNew}</SelectItem>
                  <SelectItem value="Extrait">{t.admin.badgeExtrait}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Names AR & EN */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.prodNameEn} *</Label>
              <Input
                value={nameEn}
                onChange={(e) => {
                  setNameEn(e.target.value);
                  clearErr("nameEn");
                }}
                placeholder="e.g. Sauvage Elixir Edition"
                className={cn(errors.nameEn && "border-danger")}
              />
              {errors.nameEn && (
                <p className="mt-1 text-[11px] text-danger">{errors.nameEn}</p>
              )}
            </div>
            <div>
              <Label className="mb-1.5">{t.admin.prodNameAr} *</Label>
              <Input
                value={nameAr}
                onChange={(e) => {
                  setNameAr(e.target.value);
                  clearErr("nameAr");
                }}
                placeholder="مثال: سوفاج إلكسير"
                className={cn(errors.nameAr && "border-danger")}
              />
              {errors.nameAr && (
                <p className="mt-1 text-[11px] text-danger">{errors.nameAr}</p>
              )}
            </div>
          </div>

          {/* Subtitles AR & EN */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.prodSubEn}</Label>
              <Input
                value={subtitleEn}
                onChange={(e) => setSubtitleEn(e.target.value)}
                placeholder="Inspired by ... • Lemon & Woods"
              />
            </div>
            <div>
              <Label className="mb-1.5">{t.admin.prodSubAr}</Label>
              <Input
                value={subtitleAr}
                onChange={(e) => setSubtitleAr(e.target.value)}
                placeholder="مستوحى من ... • ليمون وأخشاب"
              />
            </div>
          </div>

          {/* Descriptions AR & EN */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.prodDescEn} *</Label>
              <Textarea
                value={descriptionEn}
                onChange={(e) => {
                  setDescriptionEn(e.target.value);
                  clearErr("descriptionEn");
                }}
                className={cn(errors.descriptionEn && "border-danger")}
              />
              {errors.descriptionEn && (
                <p className="mt-1 text-[11px] text-danger">
                  {errors.descriptionEn}
                </p>
              )}
            </div>
            <div>
              <Label className="mb-1.5">{t.admin.prodDescAr} *</Label>
              <Textarea
                value={descriptionAr}
                onChange={(e) => {
                  setDescriptionAr(e.target.value);
                  clearErr("descriptionAr");
                }}
                className={cn(errors.descriptionAr && "border-danger")}
              />
              {errors.descriptionAr && (
                <p className="mt-1 text-[11px] text-danger">
                  {errors.descriptionAr}
                </p>
              )}
            </div>
          </div>

          {/* Perfamix Scent Story Profile */}
          <div className="space-y-4 border border-border bg-surface/35 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
              {t.admin.storySectionTitle}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label className="mb-1.5">{t.admin.prodInspiredBy}</Label>
                <Input
                  value={inspiredBy}
                  onChange={(e) => setInspiredBy(e.target.value)}
                  placeholder="Dior / Tom Ford"
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodTaglineEn}</Label>
                <Input
                  value={taglineEn}
                  onChange={(e) => setTaglineEn(e.target.value)}
                  placeholder="Bold. Spiced. Confident."
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodTaglineAr}</Label>
                <Input
                  value={taglineAr}
                  onChange={(e) => setTaglineAr(e.target.value)}
                  placeholder="جريء. متبل. واثق."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5">{t.admin.prodAccordsEn}</Label>
                <Input
                  value={accordsEn}
                  onChange={(e) => setAccordsEn(e.target.value)}
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodAccordsAr}</Label>
                <Input
                  value={accordsAr}
                  onChange={(e) => setAccordsAr(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-2">{t.admin.prodSeasons}</Label>
                <div className="flex flex-wrap gap-2">
                  {(["SPRING", "SUMMER", "AUTUMN", "WINTER"] as const).map(
                    (sk) => {
                      const active = seasons.includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() =>
                            setSeasons((prev) =>
                              active
                                ? prev.filter((x) => x !== sk)
                                : [...prev, sk]
                            )
                          }
                          className={cn(
                            "border px-3 py-1.5 text-[11px] transition-colors",
                            active
                              ? "border-ink bg-ink text-canvas"
                              : "border-border bg-canvas text-ink-muted hover:border-ink"
                          )}
                        >
                          {t.pdp.seasons[sk]}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div>
                <Label className="mb-2">{t.admin.prodTimeOfDay}</Label>
                <div className="flex flex-wrap gap-2">
                  {(["DAY", "NIGHT"] as const).map((tk) => {
                    const active = timeOfDay.includes(tk);
                    return (
                      <button
                        key={tk}
                        type="button"
                        onClick={() =>
                          setTimeOfDay((prev) =>
                            active
                              ? prev.filter((x) => x !== tk)
                              : [...prev, tk]
                          )
                        }
                        className={cn(
                          "border px-3 py-1.5 text-[11px] transition-colors",
                          active
                            ? "border-ink bg-ink text-canvas"
                            : "border-border bg-canvas text-ink-muted hover:border-ink"
                        )}
                      >
                        {t.pdp.timeOfDay[tk]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1.5">{t.admin.prodOccasionsEn}</Label>
                <Input
                  value={occasionsEn}
                  onChange={(e) => setOccasionsEn(e.target.value)}
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodOccasionsAr}</Label>
                <Input
                  value={occasionsAr}
                  onChange={(e) => setOccasionsAr(e.target.value)}
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodMoodEn}</Label>
                <Input
                  value={moodEn}
                  onChange={(e) => setMoodEn(e.target.value)}
                />
              </div>
              <div>
                <Label className="mb-1.5">{t.admin.prodMoodAr}</Label>
                <Input
                  value={moodAr}
                  onChange={(e) => setMoodAr(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Images Upload + URL + Previews */}
          <div className="space-y-3 border border-border bg-surface/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>{t.admin.prodImages}</Label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? t.admin.uploading : t.admin.uploadImage}
                </Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://... or /images/products/..."
                dir="ltr"
              />
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleAddImageUrl}
              >
                {t.admin.addImageUrl}
              </Button>
            </div>

            {errors.images && (
              <p className="text-[11px] text-danger">{errors.images}</p>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              {images.map((src, idx) => (
                <div
                  key={`${src.slice(0, 30)}-${idx}`}
                  className="relative h-16 w-16 border border-border bg-canvas"
                >
                  <img
                    src={src}
                    alt={`Product ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute -end-2 -top-2 flex h-5 w-5 items-center justify-center bg-ink text-canvas hover:bg-danger"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Variants Builder */}
          <div className="space-y-3 border border-border bg-surface/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>{t.admin.variantsTitle}</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    {
                      label: "110ml",
                      sku: "",
                      price: "1300",
                      compareAtPrice: "",
                      stockQty: "10",
                      lowStockThreshold: String(defaultLowStockThreshold),
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                {t.admin.addVariant}
              </Button>
            </div>

            <div className="space-y-2.5">
              {variants.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 items-start gap-2 border border-border bg-canvas p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-[9px]">{t.admin.varLabel}</Label>
                    <Input
                      value={row.label}
                      onChange={(e) => {
                        updateVariant(idx, { label: e.target.value });
                        clearErr(`variants.${idx}.label`);
                      }}
                      placeholder="55ml"
                      className={cn(
                        errors[`variants.${idx}.label`] && "border-danger"
                      )}
                    />
                    {errors[`variants.${idx}.label`] && (
                      <p className="mt-1 text-[10px] text-danger">
                        {errors[`variants.${idx}.label`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-[9px]">{t.admin.varSku}</Label>
                    <Input
                      value={row.sku}
                      onChange={(e) =>
                        updateVariant(idx, { sku: e.target.value.toUpperCase() })
                      }
                      placeholder="AUTO"
                      dir="ltr"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-[9px]">{t.admin.varPrice}</Label>
                    <Input
                      type="number"
                      min="1"
                      value={row.price}
                      onChange={(e) => {
                        updateVariant(idx, { price: e.target.value });
                        clearErr(`variants.${idx}.price`);
                      }}
                      className={cn(
                        errors[`variants.${idx}.price`] && "border-danger"
                      )}
                    />
                    {errors[`variants.${idx}.price`] && (
                      <p className="mt-1 text-[10px] text-danger">
                        {errors[`variants.${idx}.price`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-[9px]">
                      {t.admin.varCompareAt}
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      value={row.compareAtPrice}
                      onChange={(e) => {
                        updateVariant(idx, { compareAtPrice: e.target.value });
                        clearErr(`variants.${idx}.compareAtPrice`);
                      }}
                      placeholder="-"
                      className={cn(
                        errors[`variants.${idx}.compareAtPrice`] &&
                          "border-danger"
                      )}
                    />
                    {errors[`variants.${idx}.compareAtPrice`] && (
                      <p className="mt-1 text-[10px] text-danger">
                        {errors[`variants.${idx}.compareAtPrice`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-[9px]">{t.admin.varStock}</Label>
                    <Input
                      type="number"
                      min="0"
                      value={row.stockQty}
                      onChange={(e) => {
                        updateVariant(idx, { stockQty: e.target.value });
                        clearErr(`variants.${idx}.stockQty`);
                      }}
                      className={cn(
                        errors[`variants.${idx}.stockQty`] && "border-danger"
                      )}
                    />
                    {errors[`variants.${idx}.stockQty`] && (
                      <p className="mt-1 text-[10px] text-danger">
                        {errors[`variants.${idx}.stockQty`]}
                      </p>
                    )}
                  </div>
                  <div className="flex items-start gap-1.5 sm:col-span-2">
                    <div className="flex-1">
                      <Label className="mb-1 text-[9px]">
                        {t.admin.varThreshold}
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        value={row.lowStockThreshold}
                        onChange={(e) => {
                          updateVariant(idx, {
                            lowStockThreshold: e.target.value,
                          });
                          clearErr(`variants.${idx}.lowStockThreshold`);
                        }}
                        className={cn(
                          errors[`variants.${idx}.lowStockThreshold`] &&
                            "border-danger"
                        )}
                      />
                    </div>
                    {variants.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setVariants((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="mt-5 text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Featured Switch */}
          <div className="flex items-center justify-between border border-border px-4 py-3">
            <Label htmlFor="prod-featured" className="cursor-pointer">
              {t.admin.prodFeatured}
            </Label>
            <Switch
              id="prod-featured"
              checked={isFeatured}
              onCheckedChange={setIsFeatured}
            />
          </div>

          <Button type="submit" size="lg" disabled={saving} className="w-full">
            {isEdit ? t.admin.saveProduct : t.admin.publishProduct}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
