"use client";

import { PerfumeBottleSpinner } from "@/components/ui/perfume-loader";
import { useStoreUI } from "@/store/use-store-ui";

export default function Loading() {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
  const brandName =
    locale === "ar" ? settings.brandNameAr : settings.brandNameEn;

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-canvas">
      <PerfumeBottleSpinner label={brandName} />
    </div>
  );
}
