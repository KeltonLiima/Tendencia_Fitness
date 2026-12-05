import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Form';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { Pagination } from '@/components/ui/Pagination';
import { PageHeader } from '@/components/admin/PageHeader';
import { useDebounce, useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import {
  formatCurrency,
  formatDate,
  ORDER_STATUS_LABELS,
} from '@/lib/format';
import { listAdminOrders } from '@/services/admin.service';
import type { Order, OrderStatus, Paginated } from '@/types';

const STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABELS) as Array<[OrderStatus, string]>;

function isOrderStatus(value: string | null): value is OrderStatus {
  return Boolean(value && value in ORDER_STATUS_LABELS);
}

export function OrdersPage() {
  useDocumentTitle('Pedidos');
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status');
  const status: OrderStatus | '' = isOrderStatus(statusParam) ? statusParam : '';

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    listAdminOrders({
      status: status || undefined,
      search: debouncedSearch.trim() || undefined,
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
  }, [debouncedSearch, status, page, reloadKey]);

  function changeStatus(value: string) {
    setPage(1);
    setSearchParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (value) updated.set('status', value);
        else updated.delete('status');
        return updated;
      },
      { replace: true },
    );
  }

  const hasFilters = Boolean(searchInput || status);
  const orders = result?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Pedidos"
        description="Confirme pagamentos, acompanhe envios e gerencie o status de cada compra."
        eyebrow="Vendas"
        actions={
          <button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="inline-flex h-11 items-center justify-center rounded-full border border-brand-200 bg-white px-6 text-sm font-semibold text-ink transition hover:border-brand-400 hover:bg-brand-50"
          >
            Atualizar lista
          </button>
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
              placeholder="Buscar por pedido, cliente ou telefone"
              aria-label="Buscar pedidos"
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

          <Select
            value={status}
            onChange={(event) => changeStatus(event.target.value)}
            aria-label="Filtrar por status"
            className="sm:w-56"
          >
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                changeStatus('');
                setPage(1);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              <X className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          ) : null}

          <p className="text-xs text-muted lg:ml-auto">
            {loading ? 'Carregando...' : `${result?.total ?? 0} pedido(s)`}
          </p>
        </div>
      </div>

      {error ? (
        <EmptyState
          icon={ClipboardList}
          title="Não foi possível carregar os pedidos"
          description={error}
          action={<Button onClick={() => setReloadKey((current) => current + 1)}>Tentar novamente</Button>}
        />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={hasFilters ? 'Nenhum pedido encontrado' : 'Nenhum pedido registrado'}
          description={
            hasFilters
              ? 'Ajuste a busca ou o status para encontrar o pedido desejado.'
              : 'Quando uma cliente finalizar uma compra, o pedido aparecerá aqui para confirmação.'
          }
          action={
            hasFilters ? (
              <Button
                onClick={() => {
                  setSearchInput('');
                  changeStatus('');
                  setPage(1);
                }}
              >
                Limpar filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-brand-50/60 text-[10px] font-bold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3">Pedido</th>
                    <th className="px-4 py-3">Cliente</th>
                    <th className="px-4 py-3">Data</th>
                    <th className="px-4 py-3">Itens</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-50">
                  {orders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-brand-50/30">
                      <td className="px-5 py-3">
                        <Link
                          to={`/admin/pedidos/${order.id}`}
                          className="font-semibold text-ink transition hover:text-brand-700"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{order.customer.name}</p>
                        <p className="max-w-48 truncate text-[11px] text-muted">{order.customer.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">{formatDate(order.createdAt)}</td>
                      <td className="px-4 py-3 text-xs text-muted">{order.itemCount}</td>
                      <td className="px-4 py-3 font-semibold text-ink">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/admin/pedidos/${order.id}`}
                          className="text-xs font-semibold text-brand-700 transition hover:text-brand-900"
                        >
                          Ver detalhes
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/admin/pedidos/${order.id}`}
                className="block rounded-2xl border border-brand-100 bg-white p-4 shadow-sm transition hover:border-brand-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">{order.orderNumber}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {order.customer.name} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-brand-50 pt-3">
                  <span className="text-[11px] text-muted">
                    {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'}
                  </span>
                  <span className="font-bold text-ink">{formatCurrency(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>

          <Pagination page={page} totalPages={result?.totalPages ?? 1} onChange={setPage} className="mt-8" />
        </>
      )}
    </div>
  );
}
