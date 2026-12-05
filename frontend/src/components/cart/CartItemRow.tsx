import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import type { CartItem } from '@/types';

interface CartItemRowProps {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItemRow({ item, onQuantityChange, onRemove }: CartItemRowProps) {
  return (
    <article className="flex gap-4 border-b border-brand-50 py-5 first:pt-0 last:border-0">
      <Link to={`/produto/${item.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:h-32 sm:w-28">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/produto/${item.slug}`}
              className="line-clamp-2 text-sm font-semibold text-ink transition hover:text-brand-700"
            >
              {item.name}
            </Link>
            <p className="mt-1 text-xs text-muted">
              Tam: <span className="font-medium text-ink">{item.size}</span> · Cor:{' '}
              <span className="font-medium text-ink">{item.color}</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatCurrency(item.unitPrice)} cada
              {item.originalPrice > item.unitPrice ? (
                <span className="ml-1.5 line-through">{formatCurrency(item.originalPrice)}</span>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="rounded-full p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Remover ${item.name} do carrinho`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <QuantityStepper value={item.quantity} onChange={onQuantityChange} max={Math.max(1, item.stock)} size="sm" />
          <div className="text-right">
            <p className="text-sm font-bold text-ink">{formatCurrency(item.unitPrice * item.quantity)}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
