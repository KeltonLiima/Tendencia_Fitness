import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Package, ShoppingBag } from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { listMyOrders } from '@/services/orders.service';
import type { Order } from '@/types';

export function OrdersPage() {
  useDocumentTitle('Meus pedidos');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listMyOrders();
      setOrders(result);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  return (
    <div className="container-page py-8 md:py-12">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
            Sua conta
          </p>
          <h1 className="font-display text-4xl text-ink">Meus pedidos</h1>
          <p className="mt-1.5 text-sm text-muted">
            Acompanhe o status e os detalhes de cada compra.
          </p>
        </div>
        <Link to="/produtos" className={buttonStyles('outline', 'md')}>
          Continuar comprando <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <PageLoader label="Carregando seus pedidos..." />
      ) : error ? (
        <EmptyState
          icon={Package}
          title="Não foi possível carregar seus pedidos"
          description={error}
          action={<Button onClick={() => setReloadKey((current) => current + 1)}>Tentar novamente</Button>}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Você ainda não fez pedidos"
          description="Quando finalizar uma compra, ela aparecerá aqui com o status atualizado pela loja."
          action={
            <Link to="/produtos" className={buttonStyles('primary', 'lg')}>
              Explorar produtos
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/meus-pedidos/${order.id}`}
              className="group block rounded-3xl border border-brand-100 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-soft sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">{order.orderNumber}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {formatDate(order.createdAt)} · {order.itemCount}{' '}
                    {order.itemCount === 1 ? 'item' : 'itens'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl text-ink">{formatCurrency(order.total)}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                    Ver detalhes <ChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                {order.items.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="h-16 w-13 shrink-0 overflow-hidden rounded-lg bg-brand-50"
                    title={item.productName}
                  >
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                ))}
                {order.items.length > 4 ? (
                  <span className="text-xs font-semibold text-muted">+{order.items.length - 4}</span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
