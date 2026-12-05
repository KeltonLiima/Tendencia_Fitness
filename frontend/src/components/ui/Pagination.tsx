import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/format';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let current = start; current <= end; current += 1) {
    pages.push(current);
  }

  return (
    <nav className={cn('flex items-center justify-center gap-1.5', className)} aria-label="Paginação">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="grid h-9 w-9 place-items-center rounded-full border border-brand-100 text-muted transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"
        aria-label="Página anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          aria-current={number === page ? 'page' : undefined}
          className={cn(
            'h-9 min-w-9 rounded-full px-2 text-sm font-semibold transition',
            number === page
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
              : 'text-muted hover:bg-brand-50 hover:text-brand-700',
          )}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="grid h-9 w-9 place-items-center rounded-full border border-brand-100 text-muted transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"
        aria-label="Próxima página"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
