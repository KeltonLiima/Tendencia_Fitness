import { Check } from 'lucide-react';
import { cn } from '@/lib/format';
import { colorSwatch } from '@/lib/colors';
import type { Product, ProductVariant } from '@/types';

interface VariantSelectorProps {
  product: Product;
  selectedSize: string;
  selectedColor: string;
  selectedVariant: ProductVariant | null;
  chooseSize: (size: string) => void;
  chooseColor: (color: string) => void;
  hasStockForSize: (size: string) => boolean;
  hasStockForColor: (color: string) => boolean;
}

export function VariantSelector({
  product,
  selectedSize,
  selectedColor,
  selectedVariant,
  chooseSize,
  chooseColor,
  hasStockForSize,
  hasStockForColor,
}: VariantSelectorProps) {
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Tamanho</span>
          {selectedSize ? <span className="text-xs font-semibold text-ink">{selectedSize}</span> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((size) => {
            const disabled = !hasStockForSize(size);
            const selected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => chooseSize(size)}
                disabled={disabled}
                aria-pressed={selected}
                className={cn(
                  'relative h-10 min-w-11 rounded-xl border px-3 text-sm font-semibold transition',
                  selected
                    ? 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/20'
                    : 'border-brand-100 bg-white text-ink hover:border-brand-400',
                  disabled && 'cursor-not-allowed border-brand-50 text-muted/40 line-through hover:border-brand-50',
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Cor</span>
          {selectedColor ? <span className="text-xs font-semibold text-ink">{selectedColor}</span> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((color) => {
            const disabled = !hasStockForColor(color);
            const selected = selectedColor === color;
            const swatch = colorSwatch(color);
            const isLight = ['#ffffff', '#f4efe6', '#d9c7ae'].includes(swatch);
            return (
              <button
                key={color}
                type="button"
                onClick={() => chooseColor(color)}
                disabled={disabled}
                aria-pressed={selected}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition',
                  selected
                    ? 'border-brand-600 bg-brand-50 text-brand-900'
                    : 'border-brand-100 bg-white text-ink hover:border-brand-400',
                  disabled && 'cursor-not-allowed opacity-40',
                )}
              >
                <span
                  className={cn(
                    'grid h-4 w-4 place-items-center rounded-full ring-1 ring-inset ring-black/10',
                    isLight && 'ring-black/20',
                  )}
                  style={{ backgroundColor: swatch }}
                >
                  {selected ? (
                    <Check className={cn('h-2.5 w-2.5', isLight ? 'text-ink' : 'text-white')} />
                  ) : null}
                </span>
                {color}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-xs" aria-live="polite">
        {selectedSize && selectedColor ? (
          selectedVariant && selectedVariant.stock > 0 ? (
            <span className="font-semibold text-emerald-700">
              Disponivel para compra
            </span>
          ) : (
            <span className="font-semibold text-rose-600">Combinação esgotada.</span>
          )
        ) : (
          <span className="text-muted">Selecione tamanho e cor para continuar.</span>
        )}
      </div>
    </div>
  );
}
