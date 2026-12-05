import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { buildWhatsAppUrl, cn } from '@/lib/format';
import { useSettings } from '@/contexts/SettingsContext';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import type { BannerSettings } from '@/types';

function BannerCta({ href, label, light = false }: { href: string; label: string; light?: boolean }) {
  if (!label) return null;
  const classes = light
    ? 'inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-ink shadow-lg transition hover:bg-brand-100'
    : 'inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700';

  if (href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {label}
        <ArrowRight className="h-4 w-4" />
      </a>
    );
  }
  return (
    <Link to={href || '/produtos'} className={classes}>
      {label}
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export function HeroCarousel() {
  const { settings } = useSettings();
  const slides = useMemo<BannerSettings[]>(
    () => settings.heroSlides.filter((slide) => slide.imageUrl),
    [settings.heroSlides],
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) {
    return (
      <section className="relative flex min-h-[520px] items-center overflow-hidden bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500">
        <div className="container-page py-20 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Tendência Fitness</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-tight sm:text-6xl">
            Moda fitness para treinar com estilo.
          </h1>
          <p className="mt-4 max-w-lg text-white/75">{settings.tagline}</p>
          <Link
            to="/produtos"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-ink"
          >
            Ver produtos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }

  const slide = slides[index];
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Vim pelo site da ${settings.storeName} e gostaria de ajuda para escolher uma peça.`,
  );

  return (
    <section
      className="relative isolate overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carrossel"
      aria-label="Destaques da loja"
    >
      <div className="relative h-[78vh] min-h-[540px] max-h-[760px] w-full">
        {slides.map((item, slideIndex) => (
          <div
            key={`${item.imageUrl}-${slideIndex}`}
            className={cn(
              'absolute inset-0 transition-opacity duration-1000',
              slideIndex === index ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
            aria-hidden={slideIndex !== index}
          >
            <img
              src={item.imageUrl}
              alt=""
              className={cn('h-full w-full object-cover object-center', slideIndex === index && 'hero-zoom')}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/60 to-ink/10" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/60 to-transparent" />
          </div>
        ))}

        <div className="container-page relative flex h-full items-center">
          <div key={index} className="max-w-2xl pb-20 text-white animate-fade-up">
            <p className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-brand-200">
              <span className="h-px w-8 bg-brand-300" aria-hidden="true" />
              Coleção Tendência
            </p>
            <h1 className="max-w-xl font-display text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
              {slide.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <BannerCta href={slide.ctaHref} label={slide.ctaLabel} light />
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Falar no WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="container-page absolute inset-x-0 bottom-6 flex items-end justify-between">
          <div className="flex items-center gap-2">
            {slides.map((item, slideIndex) => (
              <button
                key={`${item.title}-${slideIndex}`}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`Ir para o slide ${slideIndex + 1}`}
                aria-current={slideIndex === index}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-500',
                  slideIndex === index ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70',
                )}
              />
            ))}
            <span className="ml-3 text-[10px] font-semibold tracking-widest text-white/50">
              {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>

          {slides.length > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndex((current) => (current - 1 + slides.length) % slides.length)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
                aria-label="Slide anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((current) => (current + 1) % slides.length)}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
                aria-label="Próximo slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
