import { Link } from 'react-router-dom';
import { cn } from '@/lib/format';
import { useSettings } from '@/contexts/SettingsContext';

interface LogoProps {
  tone?: 'dark' | 'light';
  className?: string;
  compact?: boolean;
}

export function Logo({ tone = 'dark', className, compact = false }: LogoProps) {
  const { settings } = useSettings();
  const initials = settings.storeName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5', className)} aria-label={settings.storeName}>
      {settings.logoUrl ? (
        <img src={settings.logoUrl} alt={settings.storeName} className="h-11 w-auto max-w-44 object-contain" />
      ) : (
        <>
          <span
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-lg font-semibold shadow-sm',
              tone === 'dark' ? 'bg-brand-600 text-white' : 'bg-white/15 text-white ring-1 ring-white/25',
            )}
            aria-hidden="true"
          >
            {initials || 'TF'}
          </span>
          <span className="flex flex-col leading-none">
            <span
              className={cn(
                'font-display text-[1.3rem] tracking-tight',
                tone === 'dark' ? 'text-ink' : 'text-white',
              )}
            >
              {settings.storeName}
            </span>
            {!compact ? (
              <span
                className={cn(
                  'mt-1 text-[9px] font-bold uppercase tracking-[0.32em]',
                  tone === 'dark' ? 'text-brand-600' : 'text-white/60',
                )}
              >
                Moda fitness
              </span>
            ) : null}
          </span>
        </>
      )}
    </Link>
  );
}
