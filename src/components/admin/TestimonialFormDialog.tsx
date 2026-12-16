"use client";

import * as React from "react";
import { Star, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createAdminTestimonialFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import type { Locale, TestimonialDTO } from "@/types/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { uploadAdminImage } from "./image-upload-helper";

interface TestimonialFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  editingTestimonial: TestimonialDTO | null;
  onSaved: () => void;
}

export function TestimonialFormDialog({
  open,
  onOpenChange,
  locale,
  editingTestimonial,
  onSaved,
}: TestimonialFormDialogProps) {
  const t = dictionary[locale];
  const isEdit = Boolean(editingTestimonial);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [name, setName] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [commentAr, setCommentAr] = React.useState("");
  const [commentEn, setCommentEn] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [sortOrder, setSortOrder] = React.useState("0");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingTestimonial) {
      setName(editingTestimonial.name);
      setRating(editingTestimonial.rating);
      setCommentAr(editingTestimonial.commentAr);
      setCommentEn(editingTestimonial.commentEn ?? "");
      setImageUrl(editingTestimonial.imageUrl ?? "");
      setIsActive(editingTestimonial.isActive);
      setSortOrder(String(editingTestimonial.sortOrder));
    } else {
      setName("");
      setRating(5);
      setCommentAr("");
      setCommentEn("");
      setImageUrl("");
      setIsActive(true);
      setSortOrder("0");
    }
  }, [open, editingTestimonial]);

  const clearErr = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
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
    const parsed = createAdminTestimonialFormSchema(locale).safeParse({
      name,
      rating,
      commentAr,
      commentEn,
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
      const endpoint = isEdit
        ? `/api/admin/testimonials/${editingTestimonial!.id}`
        : "/api/admin/testimonials";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name,
          rating: parsed.data.rating,
          commentAr: parsed.data.commentAr,
          commentEn: parsed.data.commentEn || null,
          imageUrl: imageUrl.trim() || null,
          isActive,
          sortOrder: parsed.data.sortOrder,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
        return;
      }
      toast.success(
        isEdit
          ? t.admin.toastTestimonialUpdated
          : t.admin.toastTestimonialCreated
      );
      onSaved();
      onOpenChange(false);
    } catch {
      toast.error(t.admin.toastSaveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" dir={locale === "ar" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t.admin.editTestimonial : t.admin.addTestimonial}
          </DialogTitle>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.testimonialName} *</Label>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearErr("name");
                }}
                className={cn(errors.name && "border-danger")}
              />
              {errors.name && (
                <p className="mt-1 text-[11px] text-danger">{errors.name}</p>
              )}
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.testimonialRating} *</Label>
              <div className="flex h-10 items-center gap-1.5 border border-border px-3">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4",
                        starVal <= rating
                          ? "fill-gold text-gold"
                          : "text-border"
                      )}
                    />
                  </button>
                ))}
                <span className="ms-auto text-xs font-medium text-ink">
                  {rating}/5
                </span>
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-1.5">{t.admin.testimonialCommentAr} *</Label>
            <Textarea
              value={commentAr}
              onChange={(e) => {
                setCommentAr(e.target.value);
                clearErr("commentAr");
              }}
              className={cn("min-h-[90px]", errors.commentAr && "border-danger")}
            />
            {errors.commentAr && (
              <p className="mt-1 text-[11px] text-danger">{errors.commentAr}</p>
            )}
          </div>

          <div>
            <Label className="mb-1.5">{t.admin.testimonialCommentEn}</Label>
            <Textarea
              value={commentEn}
              onChange={(e) => setCommentEn(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.testimonialImage}</Label>
              <div className="flex items-center gap-2">
                {imageUrl && (
                  <div className="relative h-10 w-10 shrink-0 border border-border">
                    <img
                      src={imageUrl}
                      alt="Avatar"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="absolute -end-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-white"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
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

            <div>
              <Label className="mb-1.5">{t.admin.catSortOrder}</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  clearErr("sortOrder");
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

          <div className="flex items-center justify-between border border-border px-4 py-3">
            <span className="text-xs font-medium text-ink">
              {t.admin.testimonialActive}
            </span>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <Button type="submit" size="lg" disabled={saving} className="w-full">
            {isEdit ? t.admin.saveCategory : t.admin.addTestimonial}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
