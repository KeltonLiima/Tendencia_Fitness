import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Form';
import { Pagination } from '@/components/ui/Pagination';
import { ProductGrid } from '@/components/products/ProductGrid';
import { useDebounce, useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { cn } from '@/lib/format';
import * as catalogService from '@/services/catalog.service';
import type { Category, Product } from '@/types';

const SORT_OPTIONS = [
  { value: 'novidades', label: 'Novidades', api: 'newest' },
  { value: 'mais-vendidos', label: 'Mais vendidos', api: 'best_sellers' },
  { value: 'nome', label: 'Nome de A a Z', api: 'name' },
] as const;

function resolveSort(value: string | null): (typeof SORT_OPTIONS)[number] {
  return SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];
}

const PAGE_SIZE = 12;

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('busca')?.trim() ?? '';
  const category = params.get('categoria') ?? '';
  const sort = resolveSort(params.get('ordenar'));
  const rawPage = Number(params.get('pagina') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const activeCategory = categories.find((item) => item.slug === category);
  const hasFilters = Boolean(search || category || params.get('ordenar'));

  useDocumentTitle(activeCategory?.name ?? (search ? 'Busca' : 'Produtos'));

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next === search) return;
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next) updated.set('busca', next);
        else updated.delete('busca');
        updated.delete('pagina');
        return updated;
      },
      { replace: true },
    );
  }, [debouncedSearch, search, setParams]);

  useEffect(() => {
    catalogService
      .listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    catalogService
      .listProducts({
        search: search || undefined,
        category: category || undefined,
        sort: sort.api,
        page,
        limit: PAGE_SIZE,
      })
      .then((result) => {
        if (!active) return;
        setProducts(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setProducts([]);
        setTotal(0);
        setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort.api, page, reloadKey]);

  function updateFilter(key: string, value?: string) {
    setParams((current) => {
      const updated = new URLSearchParams(current);
      if (value) updated.set(key, value);
      else updated.delete(key);
      if (key !== 'pagina') updated.delete('pagina');
      return updated;
    });
  }

  function clearFilters() {
    setParams({});
    setSearchInput('');
  }

  const heading = activeCategory?.name ?? (search ? 'Resultados da busca' : 'Todos os produtos');
  const description =
    activeCategory?.description ??
    (search
      ? `Peças encontradas para “${search}”. Refine a busca ou explore as categorias.`
      : 'Peças pensadas para acompanhar o seu ritmo, do treino ao dia a dia.');

  return (
    <>
      <section className="border-b border-brand-100 bg-gradient-to-br from-brand-50 via-white to-cream">
        <div className="container-page py-10 sm:py-14">
          <nav className="mb-4 flex items-center gap-2 text-[11px] font-medium text-muted" aria-label="Você está aqui">
            <Link to="/" className="transition hover:text-ink">
              Início
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{activeCategory?.name ?? 'Produtos'}</span>
          </nav>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
                <span className="h-px w-6 bg-brand-400" aria-hidden="true" />
                Coleção Tendência
              </p>
              <h1 className="font-display text-4xl text-ink sm:text-5xl">{heading}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
            </div>
            {!loading ? (
              <p className="text-xs font-semibold text-muted">
                {total} {total === 1 ? 'produto' : 'produtos'}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="container-page py-8 md:py-12">
        <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-8">
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" /> Categorias
                </h2>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => updateFilter('categoria')}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition',
                      !category
                        ? 'bg-brand-50 font-semibold text-brand-800'
                        : 'text-muted hover:bg-brand-50/70 hover:text-ink',
                    )}
                  >
                    Todas as peças
                  </button>
                  {categories.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateFilter('categoria', item.slug)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition',
                        category === item.slug
                          ? 'bg-brand-50 font-semibold text-brand-800'
                          : 'text-muted hover:bg-brand-50/70 hover:text-ink',
                      )}
                    >
                      <span>{item.name}</span>
                      <span className="text-[10px] text-muted">{item.productCount}</span>
                    </button>
                  ))}
                </div>
              </div>

              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-900"
                >
                  <X className="h-3.5 w-3.5" /> Limpar filtros
                </button>
              ) : null}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Buscar por nome ou descrição"
                  aria-label="Buscar produtos"
                  className="h-11 w-full rounded-xl border border-brand-100 bg-white pl-10 pr-10 text-sm text-ink placeholder:text-muted/60 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100"
                />
                {searchInput ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateFilter('busca');
                    }}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-brand-50 hover:text-ink"
                    aria-label="Limpar busca"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="shrink-0 text-xs font-semibold text-muted">
                  Ordenar
                </label>
                <Select
                  id="sort"
                  value={sort.value}
                  onChange={(event) =>
                    updateFilter(
                      'ordenar',
                      event.target.value === 'novidades' ? undefined : event.target.value,
                    )
                  }
                  className="h-11 min-w-40"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:hidden">
              <button
                type="button"
                onClick={() => updateFilter('categoria')}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition',
                  !category
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-brand-100 bg-white text-muted',
                )}
              >
                Todas
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateFilter('categoria', item.slug)}
                  className={cn(
                    'shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition',
                    category === item.slug
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-brand-100 bg-white text-muted',
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <div className="mt-7">
              {error ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Não foi possível carregar o catálogo"
                  description={error}
                  action={
                    <Button onClick={() => setReloadKey((current) => current + 1)}>
                      Tentar novamente
                    </Button>
                  }
                />
              ) : loading ? (
                <ProductGrid products={[]} loading skeletonCount={8} />
              ) : products.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Nenhum produto encontrado"
                  description="Tente outra busca ou remova os filtros para ver todas as peças disponíveis."
                  action={
                    hasFilters ? (
                      <Button onClick={clearFilters}>Limpar filtros</Button>
                    ) : (
                      <Link to="/" className={buttonStyles('outline', 'md')}>
                        Voltar para a loja
                      </Link>
                    )
                  }
                />
              ) : (
                <>
                  <ProductGrid products={products} />
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onChange={(nextPage) =>
                      updateFilter('pagina', nextPage > 1 ? String(nextPage) : undefined)
                    }
                    className="mt-12"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
