"use client";

import * as React from "react";
import { Star, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import {
  createAdminReviewFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import type {
  Locale,
  ProductDTO,
  ProductReviewDTO,
  ReviewStatusType,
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

interface ReviewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  products: ProductDTO[];
  editingReview: ProductReviewDTO | null;
  onSaved: () => void;
}

export function ReviewFormDialog({
  open,
  onOpenChange,
  locale,
  products,
  editingReview,
  onSaved,
}: ReviewFormDialogProps) {
  const t = dictionary[locale];
  const isEdit = Boolean(editingReview);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [productId, setProductId] = React.useState(products[0]?.id ?? "");
  const [customerName, setCustomerName] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [status, setStatus] = React.useState<ReviewStatusType>("APPROVED");
  const [isVerified, setIsVerified] = React.useState(true);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingReview) {
      setProductId(editingReview.productId);
      setCustomerName(editingReview.customerName);
      setRating(editingReview.rating);
      setComment(editingReview.comment);
      setImageUrl(editingReview.imageUrl ?? "");
      setStatus(editingReview.status);
      setIsVerified(editingReview.isVerified);
    } else {
      setProductId(products[0]?.id ?? "");
      setCustomerName("");
      setRating(5);
      setComment("");
      setImageUrl("");
      setStatus("APPROVED");
      setIsVerified(true);
    }
  }, [open, editingReview, products]);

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
    const parsed = createAdminReviewFormSchema(locale).safeParse({
      productId,
      customerName,
      rating,
      comment,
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
        ? `/api/admin/reviews/${editingReview!.id}`
        : "/api/admin/reviews";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? {} : { productId: parsed.data.productId }),
          customerName: parsed.data.customerName,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
          imageUrl: imageUrl.trim() || null,
          status,
          isVerified,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
        return;
      }
      toast.success(
        isEdit ? t.admin.toastReviewUpdated : t.admin.toastReviewCreated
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
            {isEdit ? t.admin.editAdminReview : t.admin.addAdminReview}
          </DialogTitle>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          {!isEdit && (
            <div>
              <Label className="mb-1.5">{t.admin.reviewProductLabel} *</Label>
              <Select
                value={productId}
                onValueChange={(v) => {
                  setProductId(v);
                  clearErr("productId");
                }}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger className={cn(errors.productId && "border-danger")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {locale === "ar" ? p.nameAr : p.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.productId && (
                <p className="mt-1 text-[11px] text-danger">
                  {errors.productId}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.testimonialName} *</Label>
              <Input
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  clearErr("customerName");
                }}
                className={cn(errors.customerName && "border-danger")}
              />
              {errors.customerName && (
                <p className="mt-1 text-[11px] text-danger">
                  {errors.customerName}
                </p>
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
            <Label className="mb-1.5">{t.pdp.reviewComment} *</Label>
            <Textarea
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                clearErr("comment");
              }}
              className={cn("min-h-[100px]", errors.comment && "border-danger")}
            />
            {errors.comment && (
              <p className="mt-1 text-[11px] text-danger">{errors.comment}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5">{t.admin.reviewStatusLabel}</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as ReviewStatusType)}
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="APPROVED">{t.admin.statusApproved}</SelectItem>
                  <SelectItem value="PENDING">{t.admin.statusPending}</SelectItem>
                  <SelectItem value="REJECTED">{t.admin.statusRejected}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5">{t.admin.testimonialImage}</Label>
              <div className="flex items-center gap-2">
                {imageUrl && (
                  <div className="relative h-10 w-10 shrink-0 border border-border">
                    <img
                      src={imageUrl}
                      alt="Review"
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
          </div>

          <div className="flex items-center justify-between border border-border px-4 py-3">
            <span className="text-xs font-medium text-ink">
              {t.admin.reviewVerifiedLabel}
            </span>
            <Switch checked={isVerified} onCheckedChange={setIsVerified} />
          </div>

          <Button type="submit" size="lg" disabled={saving} className="w-full">
            {isEdit ? t.admin.saveCategory : t.admin.addAdminReview}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
