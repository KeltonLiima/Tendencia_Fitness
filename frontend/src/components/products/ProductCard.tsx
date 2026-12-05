import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingBag } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/format';
import type { Product } from '@/types';
import { QuickAddModal } from './QuickAddModal';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const hoverImage = product.images.find((image) => image.url !== product.mainImage)?.url;

  return (
    <>
      <article className={cn('group flex flex-col', className)}>
        <div className="relative overflow-hidden rounded-2xl bg-brand-50">
          <Link
            to={`/produto/${product.slug}`}
            className="block aspect-[3/4] overflow-hidden"
            aria-label={`Ver ${product.name}`}
          >
            {product.mainImage ? (
              <img
                src={product.mainImage}
                alt={product.name}
                loading="lazy"
                className={cn(
                  'h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04]',
                  hoverImage && 'group-hover:opacity-0',
                  !product.inStock && 'opacity-60 grayscale-[20%]',
                )}
              />
            ) : (
              <div className="grid h-full place-items-center bg-brand-100 text-brand-400">
                <ShoppingBag className="h-10 w-10" />
              </div>
            )}
            {hoverImage ? (
              <img
                src={hoverImage}
                alt=""
                loading="lazy"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
              />
            ) : null}
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            {product.discountPercent > 0 ? (
              <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                -{product.discountPercent}%
              </span>
            ) : null}
          </div>

          {!product.inStock ? (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/20 backdrop-blur-[1px]">
              <span className="rounded-full bg-white/95 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink shadow-sm">
                Esgotado
              </span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            disabled={!product.inStock}
            aria-label={`Adicionar ${product.name} ao carrinho`}
            className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-lg transition-all duration-300 hover:bg-brand-600 hover:text-white disabled:cursor-not-allowed disabled:bg-white/70 disabled:text-muted/50"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">
            {product.category.name}
          </p>
          <Link to={`/produto/${product.slug}`} className="mt-1 line-clamp-1 text-sm font-semibold text-ink transition hover:text-brand-700">
            {product.name}
          </Link>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-base font-bold text-ink">{formatCurrency(product.price)}</span>
            {product.promoPrice ? (
              <span className="text-xs text-muted line-through">{formatCurrency(product.originalPrice)}</span>
            ) : null}
          </div>
          {!product.inStock ? <p className="mt-1 text-[11px] font-semibold text-rose-600">Sem estoque</p> : null}
        </div>
      </article>

      <QuickAddModal product={product} open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </>
  );
}
