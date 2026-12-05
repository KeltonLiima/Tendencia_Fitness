import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/format';
import { useSettings } from '@/contexts/SettingsContext';

export function PromoBanners() {
  const { settings } = useSettings();
  const banners = settings.promoBanners.filter((banner) => banner.active !== false && banner.imageUrl);

  if (banners.length === 0) return null;

  return (
    <div className={cn('grid gap-4', banners.length > 1 ? 'md:grid-cols-2' : '')}>
      {banners.map((banner, index) => {
        const content = (
          <>
            <img
              src={banner.imageUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-transparent" />
            <div className="absolute inset-0 flex max-w-md flex-col justify-end p-6 text-white sm:p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-200">
                Seleção especial
              </p>
              <h3 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">{banner.title}</h3>
              <p className="mt-2 text-sm text-white/75">{banner.subtitle}</p>
              {banner.ctaLabel ? (
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                  {banner.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              ) : null}
            </div>
          </>
        );

        const className = cn(
          'group relative block overflow-hidden rounded-3xl bg-brand-100',
          'aspect-[16/11] sm:aspect-[16/9]',
          index === 2 && 'md:col-span-2',
        );

        return banner.ctaHref.startsWith('http') ? (
          <a key={`${banner.title}-${index}`} href={banner.ctaHref} target="_blank" rel="noreferrer" className={className}>
            {content}
          </a>
        ) : (
          <Link key={`${banner.title}-${index}`} to={banner.ctaHref || '/produtos'} className={className}>
            {content}
          </Link>
        );
      })}
    </div>
  );
}
