import { Link } from 'react-router-dom';
import { cn } from '@/lib/format';
import type { Category } from '@/types';

export function CategoryGrid({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
      {categories.map((category, index) => (
        <Link
          key={category.id}
          to={`/produtos?categoria=${category.slug}`}
          className={cn(
            'group relative overflow-hidden rounded-2xl bg-brand-100',
            'aspect-[4/5]',
            index === categories.length - 1 && categories.length % 2 === 1 && 'col-span-2 md:col-span-1',
          )}
        >
          {category.imageUrl ? (
            <img
              src={category.imageUrl}
              alt={category.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center bg-gradient-to-br from-brand-300 to-brand-600 font-display text-5xl text-white/80">
              {category.name.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="font-display text-xl text-white">{category.name}</h3>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/65">
              {category.productCount} {category.productCount === 1 ? 'peça' : 'peças'}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
