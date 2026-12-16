"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createAdminCategoryFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import type { CategoryDTO, Locale } from "@/types/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadAdminImage } from "./image-upload-helper";

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  editingCategory: CategoryDTO | null;
  nextSortOrder: number;
  onSaved: () => void;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  locale,
  editingCategory,
  nextSortOrder,
  onSaved,
}: CategoryFormDialogProps) {
  const t = dictionary[locale];
  const isEdit = Boolean(editingCategory);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [nameEn, setNameEn] = React.useState("");
  const [nameAr, setNameAr] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [descriptionEn, setDescriptionEn] = React.useState("");
  const [descriptionAr, setDescriptionAr] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState(
    "/images/categories/oud-oriental.jpg"
  );
  const [sortOrder, setSortOrder] = React.useState("1");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingCategory) {
      setNameEn(editingCategory.nameEn);
      setNameAr(editingCategory.nameAr);
      setSlug(editingCategory.slug);
      setDescriptionEn(editingCategory.descriptionEn ?? "");
      setDescriptionAr(editingCategory.descriptionAr ?? "");
      setImageUrl(
        editingCategory.imageUrl || "/images/categories/oud-oriental.jpg"
      );
      setSortOrder(String(editingCategory.sortOrder));
    } else {
      setNameEn("");
      setNameAr("");
      setSlug("");
      setDescriptionEn("");
      setDescriptionAr("");
      setImageUrl("/images/categories/oud-oriental.jpg");
      setSortOrder(String(nextSortOrder));
    }
  }, [open, editingCategory, nextSortOrder]);

  const handleNameEnChange = (val: string) => {
    setNameEn(val);
    if (!isEdit) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setSlug(autoSlug);
    }
    if (errors.nameEn) setErrors((p) => ({ ...p, nameEn: "" }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setImageUrl(url);
      toast.success(t.admin.toastUploaded);
    } catch {
      toast.error(t.admin.toastUploadFailed);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = createAdminCategoryFormSchema(locale);
    const parsed = schema.safeParse({
      nameEn,
      nameAr,
      slug,
      descriptionEn,
      descriptionAr,
      imageUrl,
      sortOrder,
    });

    if (!parsed.success) {
      setErrors(formatZodFieldErrors(parsed.error));
      toast.error(t.validation.checkFields);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories";
      const method = editingCategory ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn: parsed.data.nameEn,
          nameAr: parsed.data.nameAr,
          slug: parsed.data.slug,
          descriptionEn: parsed.data.descriptionEn || null,
          descriptionAr: parsed.data.descriptionAr || null,
          imageUrl: parsed.data.imageUrl || null,
          sortOrder: parsed.data.sortOrder,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
        return;
      }

      toast.success(
        isEdit ? t.admin.toastCategoryUpdated : t.admin.toastCategoryCreated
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
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.admin.editCategory : t.admin.addCategory}
          </DialogTitle>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.catNameEn} *</Label>
              <Input
                value={nameEn}
                onChange={(e) => handleNameEnChange(e.target.value)}
                placeholder="e.g. Niche Perfumes"
                className={cn(errors.nameEn && "border-danger")}
              />
              {errors.nameEn && (
                <p className="mt-1 text-[11px] text-danger">{errors.nameEn}</p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.catNameAr} *</Label>
              <Input
                value={nameAr}
                onChange={(e) => {
                  setNameAr(e.target.value);
                  if (errors.nameAr) setErrors((p) => ({ ...p, nameAr: "" }));
                }}
                placeholder="مثال: عطور نيش"
                className={cn(errors.nameAr && "border-danger")}
              />
              {errors.nameAr && (
                <p className="mt-1 text-[11px] text-danger">{errors.nameAr}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.catSlug} *</Label>
              <Input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase());
                  if (errors.slug) setErrors((p) => ({ ...p, slug: "" }));
                }}
                placeholder="niche-perfumes"
                dir="ltr"
                className={cn(errors.slug && "border-danger")}
              />
              {errors.slug && (
                <p className="mt-1 text-[11px] text-danger">{errors.slug}</p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.catSortOrder}</Label>
              <Input
                type="number"
                min="0"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  if (errors.sortOrder)
                    setErrors((p) => ({ ...p, sortOrder: "" }));
                }}
                className={cn(errors.sortOrder && "border-danger")}
              />
              {errors.sortOrder && (
                <p className="mt-1 text-[11px] text-danger">
                  {errors.sortOrder}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.catDescEn}</Label>
              <Textarea
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="min-h-[70px]"
              />
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.catDescAr}</Label>
              <Textarea
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                className="min-h-[70px]"
              />
            </div>
          </div>

          <div className="space-y-2 border border-border bg-surface/40 p-3.5">
            <div className="flex items-center justify-between">
              <Label>{t.admin.catImage}</Label>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? t.admin.uploading : t.admin.uploadImage}
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={nameEn || "Category"}
                  className="h-12 w-12 shrink-0 border border-border bg-canvas object-cover"
                />
              )}
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/categories/..."
                dir="ltr"
              />
            </div>
          </div>

          <Button type="submit" size="lg" disabled={saving} className="w-full">
            {isEdit ? t.admin.saveCategory : t.admin.createCategory}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
