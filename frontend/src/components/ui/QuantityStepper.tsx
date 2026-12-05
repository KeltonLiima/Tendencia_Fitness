import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/format';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  min?: number;
  className?: string;
  size?: 'sm' | 'md';
}

export function QuantityStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  className,
  size = 'md',
}: QuantityStepperProps) {
  const height = size === 'sm' ? 'h-9' : 'h-11';
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-brand-100 bg-white',
        height,
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="grid h-full w-9 place-items-center rounded-l-full text-muted transition hover:bg-brand-50 hover:text-ink disabled:opacity-30"
        aria-label="Diminuir quantidade"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-7 text-center text-sm font-semibold text-ink" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="grid h-full w-9 place-items-center rounded-r-full text-muted transition hover:bg-brand-50 hover:text-ink disabled:opacity-30"
        aria-label="Aumentar quantidade"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
