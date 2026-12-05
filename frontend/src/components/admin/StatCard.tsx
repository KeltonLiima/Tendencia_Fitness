import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/format';

type StatTone = 'brand' | 'amber' | 'emerald' | 'sky' | 'rose';

const tones: Record<StatTone, { icon: string; value: string }> = {
  brand: { icon: 'bg-brand-100 text-brand-700', value: 'text-ink' },
  amber: { icon: 'bg-amber-50 text-amber-600', value: 'text-amber-700' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', value: 'text-emerald-700' },
  sky: { icon: 'bg-sky-50 text-sky-600', value: 'text-sky-700' },
  rose: { icon: 'bg-rose-50 text-rose-600', value: 'text-rose-700' },
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
  tone?: StatTone;
}

export function StatCard({ label, value, icon: Icon, hint, tone = 'brand' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{label}</p>
          <p className={cn('mt-2 font-display text-3xl leading-none', tones[tone].value)}>{value}</p>
        </div>
        <span className={cn('grid h-10 w-10 place-items-center rounded-xl', tones[tone].icon)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {hint ? <p className="mt-3 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
