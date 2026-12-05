import { cn } from '@/lib/format';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  skeletonCount?: number;
  className?: string;
}

export function ProductGrid({ products, loading = false, skeletonCount = 8, className }: ProductGridProps) {
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5';

  if (loading) {
    return (
      <div className={cn(grid, className)}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[3/4] rounded-2xl" />
            <div className="skeleton mt-3 h-2.5 w-16 rounded-full" />
            <div className="skeleton mt-2 h-3.5 w-3/4 rounded-full" />
            <div className="skeleton mt-2 h-4 w-24 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn(grid, className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
