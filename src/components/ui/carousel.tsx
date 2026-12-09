"use client";

import * as React from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];

interface CarouselProps {
  children: React.ReactNode;
  className?: string;
  direction?: "ltr" | "rtl";
  loop?: boolean;
  autoplay?: boolean;
  align?: "start" | "center" | "end";
  onApiReady?: (api: CarouselApi) => void;
  showArrows?: boolean;
}

export function Carousel({
  children,
  className,
  direction = "ltr",
  loop = false,
  autoplay = false,
  align = "start",
  onApiReady,
  showArrows = true,
}: CarouselProps) {
  const plugins = React.useMemo(
    () => (autoplay ? [Autoplay({ delay: 4500, stopOnInteraction: true })] : []),
    [autoplay]
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { direction, loop, align },
    plugins
  );

  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  React.useEffect(() => {
    if (!emblaApi) return;
    onApiReady?.(emblaApi);

    const update = () => {
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
    };
    update();
    emblaApi.on("select", update);
    emblaApi.on("reInit", update);
    return () => {
      emblaApi.off("select", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi, onApiReady]);

  return (
    <div className={cn("relative", className)}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">{children}</div>
      </div>

      {showArrows && (canPrev || canNext) && (
        <>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Previous slide"
            className="absolute start-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center border border-border bg-canvas/90 text-ink hover:bg-ink hover:text-canvas disabled:opacity-0 transition-all"
          >
            {direction === "rtl" ? (
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="Next slide"
            className="absolute end-3 top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center border border-border bg-canvas/90 text-ink hover:bg-ink hover:text-canvas disabled:opacity-0 transition-all"
          >
            {direction === "rtl" ? (
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </>
      )}
    </div>
  );
}

export function CarouselItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("min-w-0 shrink-0 grow-0", className)}>{children}</div>;
}

export type { CarouselApi };
