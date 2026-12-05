import { cn, formatCurrency } from '@/lib/format';

interface PriceProps {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Price({ price, originalPrice, discountPercent = 0, size = 'md', className }: PriceProps) {
  const hasPromo = Boolean(originalPrice && originalPrice > price);
  const priceClass =
    size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-base' : 'text-xl';

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className={cn('font-bold text-ink', priceClass)}>{formatCurrency(price)}</span>
      {hasPromo ? (
        <span className="text-sm text-muted line-through">{formatCurrency(originalPrice!)}</span>
      ) : null}
      {hasPromo && discountPercent > 0 ? (
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
          -{discountPercent}%
        </span>
      ) : null}
    </div>
  );
}
