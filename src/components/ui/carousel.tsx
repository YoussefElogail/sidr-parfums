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
  autoplayDelay?: number;
  align?: "start" | "center" | "end";
  onApiReady?: (api: CarouselApi) => void;
  showArrows?: boolean;
  showDots?: boolean;
  dotsClassName?: string;
}

export function Carousel({
  children,
  className,
  direction = "ltr",
  loop = false,
  autoplay = false,
  autoplayDelay = 5200,
  align = "start",
  onApiReady,
  showArrows = true,
  showDots = false,
  dotsClassName,
}: CarouselProps) {
  const plugins = React.useMemo(
    () =>
      autoplay
        ? [Autoplay({ delay: autoplayDelay, stopOnInteraction: true })]
        : [],
    [autoplay, autoplayDelay]
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { direction, loop, align },
    plugins
  );

  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);

  React.useEffect(() => {
    if (!emblaApi) return;
    onApiReady?.(emblaApi);

    const update = () => {
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
      setSelectedIndex(emblaApi.selectedScrollSnap());
      setScrollSnaps(emblaApi.scrollSnapList());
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
            className="absolute start-3 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-border bg-canvas/90 text-ink hover:bg-ink hover:text-canvas disabled:pointer-events-none disabled:opacity-0 transition-all"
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
            className="absolute end-3 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center border border-border bg-canvas/90 text-ink hover:bg-ink hover:text-canvas disabled:pointer-events-none disabled:opacity-0 transition-all"
          >
            {direction === "rtl" ? (
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </>
      )}

      {showDots && scrollSnaps.length > 1 && (
        <div
          className={cn(
            "flex items-center justify-center gap-2",
            dotsClassName ?? "mt-4"
          )}
        >
          {scrollSnaps.map((_, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={cn(
                  "h-1.5 transition-all duration-300",
                  active ? "w-7 bg-gold" : "w-2 bg-border hover:bg-ink/40"
                )}
              />
            );
          })}
        </div>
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
