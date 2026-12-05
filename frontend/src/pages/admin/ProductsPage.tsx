import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Form';
import { PageHeader } from '@/components/admin/PageHeader';
import { useToast } from '@/contexts/ToastContext';
import { useDebounce, useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import * as adminService from '@/services/admin.service';
import * as catalogService from '@/services/catalog.service';
import type { Category, Paginated, Product } from '@/types';

type StatusFilter = 'all' | 'active' | 'inactive';

function ProductStatus({ active }: { active: boolean }) {
  return (
    <span
      className={
        active
          ? 'inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700'
          : 'inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-muted'
      }
    >
      <span className={active ? 'h-1.5 w-1.5 rounded-full bg-emerald-500' : 'h-1.5 w-1.5 rounded-full bg-muted/60'} />
      {active ? 'Ativo' : 'Inativo'}
    </span>
  );
}

export function ProductsPage() {
  useDocumentTitle('Produtos');
  const { showToast } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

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

    adminService
      .listAdminProducts({
        search: debouncedSearch.trim() || undefined,
        category: category || undefined,
        status,
        page,
        limit: 10,
      })
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setResult(null);
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, category, status, page, reloadKey]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteProduct(deleteTarget.id);
      showToast('Produto excluído com sucesso.');
      setDeleteTarget(null);
      if (result && result.items.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReloadKey((current) => current + 1);
      }
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error');
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(searchInput || category || status !== 'all');
  const products = result?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Produtos"
        description="Cadastre peças, controle variações de estoque e defina o que aparece na vitrine."
        eyebrow="Catálogo"
        actions={
          <Link to="/admin/produtos/novo" className={buttonStyles('primary', 'md')}>
            <Plus className="h-4 w-4" /> Novo produto
          </Link>
        }
      />

      <div className="mb-5 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
            <input
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nome ou slug"
              aria-label="Buscar produtos"
              className="h-11 w-full rounded-xl border border-brand-100 bg-white pl-10 pr-9 text-sm text-ink placeholder:text-muted/60 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-ink"
                aria-label="Limpar busca"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              aria-label="Filtrar por categoria"
              className="sm:w-44"
            >
              <option value="">Todas as categorias</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>

            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter);
                setPage(1);
              }}
              aria-label="Filtrar por status"
              className="sm:w-36"
            >
              <option value="all">Todos os status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </Select>

            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setCategory('');
                  setStatus('all');
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900"
              >
                <X className="h-3.5 w-3.5" /> Limpar filtros
              </button>
            ) : null}
          </div>

          <p className="text-xs text-muted lg:ml-auto">
            {loading ? 'Carregando...' : `${result?.total ?? 0} produto(s)`}
          </p>
        </div>
      </div>

      {error ? (
        <EmptyState
          icon={ShoppingBag}
          title="Não foi possível carregar os produtos"
          description={error}
          action={<Button onClick={() => setReloadKey((current) => current + 1)}>Tentar novamente</Button>}
        />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={hasFilters ? 'Nenhum produto encontrado' : 'Seu catálogo está vazio'}
          description={
            hasFilters
              ? 'Ajuste a busca ou os filtros para encontrar o produto desejado.'
              : 'Cadastre a primeira peça para começar a vender na loja.'
          }
          action={
            hasFilters ? (
              <Button
                onClick={() => {
                  setSearchInput('');
                  setCategory('');
                  setStatus('all');
                  setPage(1);
                }}
              >
                Limpar filtros
              </Button>
            ) : (
              <Link to="/admin/produtos/novo" className={buttonStyles('primary', 'md')}>
                <Plus className="h-4 w-4" /> Cadastrar produto
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-brand-50/60 text-[10px] font-bold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3">Produto</th>
                    <th className="px-4 py-3">Categoria</th>
                    <th className="px-4 py-3">Preço</th>
                    <th className="px-4 py-3">Estoque</th>
                    <th className="px-4 py-3">Vendas</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-50">
                  {products.map((product) => (
                    <tr key={product.id} className="transition hover:bg-brand-50/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                            {product.mainImage ? (
                              <img src={product.mainImage} alt="" className="h-full w-full object-cover" />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-semibold text-ink">{product.name}</p>
                            <p className="max-w-56 truncate text-[11px] text-muted">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">{product.category.name}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{formatCurrency(product.price)}</p>
                        {product.promoPrice ? (
                          <p className="text-[10px] text-muted line-through">
                            {formatCurrency(product.originalPrice)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            product.totalStock === 0
                              ? 'font-bold text-rose-600'
                              : product.totalStock <= 5
                                ? 'font-bold text-amber-600'
                                : 'font-medium text-ink'
                          }
                        >
                          {product.totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">{product.salesCount}</td>
                      <td className="px-4 py-3">
                        <ProductStatus active={product.active} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/produto/${product.slug}`}
                            target="_blank"
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-brand-50 hover:text-ink"
                            aria-label={`Ver ${product.name} na loja`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/admin/produtos/${product.id}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-brand-50 hover:text-brand-700"
                            aria-label={`Editar ${product.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Excluir ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {products.map((product) => (
              <div key={product.id} className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
                <div className="flex gap-3">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                    {product.mainImage ? (
                      <img src={product.mainImage} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-semibold text-ink">{product.name}</p>
                      <ProductStatus active={product.active} />
                    </div>
                    <p className="mt-1 text-[11px] text-muted">{product.category.name}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{formatCurrency(product.price)}</span>
                      <span className="text-[11px] text-muted">
                        Estoque <strong className="text-ink">{product.totalStock}</strong> · Vendas{' '}
                        <strong className="text-ink">{product.salesCount}</strong>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2 border-t border-brand-50 pt-3">
                  <Link
                    to={`/produto/${product.slug}`}
                    target="_blank"
                    className="rounded-lg p-2 text-muted hover:bg-brand-50 hover:text-ink"
                    aria-label="Ver na loja"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/admin/produtos/${product.id}`}
                    className="rounded-lg p-2 text-muted hover:bg-brand-50 hover:text-brand-700"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={result?.totalPages ?? 1} onChange={setPage} className="mt-8" />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir produto?"
        description={
          <>
            O produto <strong className="font-semibold text-ink">{deleteTarget?.name}</strong> será
            removido do catálogo. Pedidos já registrados mantêm o histórico do item. Esta ação não pode
            ser desfeita.
          </>
        }
        confirmLabel="Excluir produto"
        danger
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
