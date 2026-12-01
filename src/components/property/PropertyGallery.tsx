"use client";
import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";
import { getPropertyPlaceholder } from "@/lib/utils";

interface PropertyGalleryProps {
  images?: string[] | null;
  title: string;
  propertyType: string;
}

/**
 * Main listing gallery with lightbox.
 * Used by the property detail page — the old detail page had its own
 * inline gallery without a lightbox while this component sat unused.
 */
export function PropertyGallery({ images, title, propertyType }: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [imgError, setImgError] = useState<Record<number, boolean>>({});

  const photoList = images && images.length > 0
    ? images
    : [getPropertyPlaceholder(propertyType)];

  const next = useCallback(() => setActiveIndex((i) => (i + 1) % photoList.length), [photoList.length]);
  const prev = useCallback(() => setActiveIndex((i) => (i - 1 + photoList.length) % photoList.length), [photoList.length]);

  // Keyboard: Esc closes the lightbox, arrows move through photos.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, next, prev]);

  return (
    <div>
      <div className="relative rounded-xl overflow-hidden bg-line group">
        <img
          src={imgError[activeIndex] ? getPropertyPlaceholder(propertyType) : photoList[activeIndex]}
          alt={`${title} — photo ${activeIndex + 1}`}
          className="w-full aspect-[16/9] object-cover"
          onError={() => setImgError((p) => ({ ...p, [activeIndex]: true }))}
        />

        {photoList.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-page transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-ink" />
            </button>
            <button
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-page transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-ink" />
            </button>
          </>
        )}

        <button
          onClick={() => setLightbox(true)}
          aria-label="View photos full screen"
          className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-ink text-xs font-semibold px-3 py-2 rounded-lg hover:bg-white transition-colors"
        >
          <Expand className="w-3.5 h-3.5" />
          {activeIndex + 1} / {photoList.length}
        </button>
      </div>

      {photoList.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
          {photoList.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              aria-label={`Photo ${i + 1}`}
              aria-current={i === activeIndex}
              className={`flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                i === activeIndex ? "border-brand-600 opacity-100" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={imgError[i] ? getPropertyPlaceholder(propertyType) : src}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
                onError={() => setImgError((p) => ({ ...p, [i]: true }))}
              />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightbox(false)}
        >
          <button
            onClick={() => setLightbox(false)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={imgError[activeIndex] ? getPropertyPlaceholder(propertyType) : photoList[activeIndex]}
            alt={`${title} — photo ${activeIndex + 1}`}
            className="max-h-[90vh] max-w-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          {photoList.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm">
                {activeIndex + 1} / {photoList.length}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
