import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { cn } from '@/lib/format';
import type { ProductImage } from '@/types';

interface ProductGalleryProps {
  images: ProductImage[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const activeImage = images[activeIndex];

  const goTo = useCallback(
    (index: number) => {
      if (images.length === 0) return;
      setActiveIndex((index + images.length) % images.length);
    },
    [images.length],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [name]);

  useEffect(() => {
    if (!lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false);
      if (event.key === 'ArrowLeft') goTo(activeIndex - 1);
      if (event.key === 'ArrowRight') goTo(activeIndex + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, activeIndex, goTo]);

  if (!activeImage) {
    return <div className="aspect-[4/5] rounded-3xl bg-brand-50" />;
  }

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-3xl bg-brand-50">
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="block aspect-[4/5] w-full cursor-zoom-in"
          aria-label="Ampliar imagem"
        >
          <img
            key={activeImage.url}
            src={activeImage.url}
            alt={activeImage.alt || name}
            className="h-full w-full object-cover animate-fade-in"
          />
        </button>
        <span className="pointer-events-none absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm opacity-0 transition group-hover:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-sm transition hover:bg-white"
              aria-label="Imagem anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-sm transition hover:bg-white"
              aria-label="Próxima imagem"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {images.map((image, index) => (
            <button
              key={image.id ?? image.url}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver imagem ${index + 1}`}
              aria-current={index === activeIndex}
              className={cn(
                'h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-brand-50 transition',
                index === activeIndex ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img src={image.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {lightbox
        ? createPortal(
            <div className="fixed inset-0 z-[95] flex flex-col bg-ink/95 animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 text-white">
                <span className="text-xs font-semibold uppercase tracking-widest text-white/60">
                  {activeIndex + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightbox(false)}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
                  aria-label="Fechar imagem ampliada"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
                <img
                  src={activeImage.url}
                  alt={activeImage.alt || name}
                  className="max-h-full max-w-full rounded-xl object-contain animate-fade-in"
                />
                {images.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex - 1)}
                      className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
                      aria-label="Imagem anterior"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex + 1)}
                      className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
                      aria-label="Próxima imagem"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
