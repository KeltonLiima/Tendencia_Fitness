import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { PageHeader } from '@/components/admin/PageHeader';
import { StatCard } from '@/components/admin/StatCard';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { getDashboard } from '@/services/admin.service';
import type { DashboardData } from '@/types';

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getDashboard();
      setData(result);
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
    <div>
      <PageHeader
        title="Dashboard"
        description="Acompanhe o catálogo, os pedidos e os pontos que precisam de atenção."
        eyebrow={formatDate(new Date())}
        actions={
          <>
            <button
              type="button"
              onClick={() => setReloadKey((current) => current + 1)}
              className={buttonStyles('outline', 'md')}
            >
              <RefreshCw className="h-4 w-4" /> Atualizar
            </button>
            <Link to="/admin/produtos/novo" className={buttonStyles('primary', 'md')}>
              <Plus className="h-4 w-4" /> Novo produto
            </Link>
          </>
        }
      />

      {loading ? (
        <PageLoader label="Carregando indicadores..." />
      ) : error || !data ? (
        <EmptyState
          icon={AlertTriangle}
          title="Não foi possível carregar o dashboard"
          description={error || 'Tente novamente em alguns instantes.'}
          action={
            <button
              type="button"
              onClick={() => setReloadKey((current) => current + 1)}
              className={buttonStyles('primary', 'md')}
            >
              Tentar novamente
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Produtos"
              value={data.stats.totalProducts}
              icon={ShoppingBag}
              hint={`${data.stats.activeProducts} ativos na vitrine`}
            />
            <StatCard
              label="Ativos"
              value={data.stats.activeProducts}
              icon={Package}
              tone="emerald"
              hint="Disponíveis para venda"
            />
            <StatCard
              label="Pedidos"
              value={data.stats.totalOrders}
              icon={ClipboardList}
              tone="sky"
              hint="Total registrado"
            />
            <StatCard
              label="Aguardando"
              value={data.stats.awaitingOrders}
              icon={AlertTriangle}
              tone="amber"
              hint="Precisam de confirmação"
            />
            <StatCard
              label="Estoque baixo"
              value={data.stats.lowStockCount}
              icon={TrendingUp}
              tone={data.stats.lowStockCount > 0 ? 'rose' : 'emerald'}
              hint="Produtos com 5 unidades ou menos"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Link
              to="/admin/pedidos?status=AWAITING_CONFIRMATION"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm transition hover:border-brand-300"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <ClipboardList className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Confirmar pedidos</p>
                  <p className="text-[11px] text-muted">{data.stats.awaitingOrders} aguardando ação</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1" />
            </Link>
            <Link
              to="/admin/produtos"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm transition hover:border-brand-300"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Gerenciar catálogo</p>
                  <p className="text-[11px] text-muted">Preços, imagens e estoque</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1" />
            </Link>
            <Link
              to="/admin/configuracoes"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm transition hover:border-brand-300"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-600">
                  <Settings className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Configurar loja</p>
                  <p className="text-[11px] text-muted">WhatsApp, banners e contatos</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-brand-50 px-5 py-4">
                <h2 className="font-display text-xl text-ink">Pedidos recentes</h2>
                <Link to="/admin/pedidos" className="text-xs font-semibold text-brand-700 hover:text-brand-900">
                  Ver todos
                </Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-muted">
                  Nenhum pedido registrado ainda.
                </p>
              ) : (
                <div className="divide-y divide-brand-50">
                  {data.recentOrders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/admin/pedidos/${order.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-brand-50/50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{order.orderNumber}</p>
                        <p className="mt-0.5 truncate text-[11px] text-muted">
                          {order.customerName} · {formatDate(order.createdAt)} · {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'item' : 'itens'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <OrderStatusBadge status={order.status} />
                        <span className="text-sm font-bold text-ink">{formatCurrency(order.total)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-brand-50 px-5 py-4">
                  <h2 className="font-display text-lg text-ink">Estoque baixo</h2>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                    {data.stats.lowStockCount}
                  </span>
                </div>
                {data.lowStockProducts.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-muted">
                    Nenhum produto ativo com estoque baixo.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-50">
                    {data.lowStockProducts.map((product) => (
                      <div key={product.id} className="flex items-center gap-3 px-5 py-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </div>
                        <p className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">
                          {product.name}
                        </p>
                        <span
                          className={
                            product.totalStock === 0
                              ? 'rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                              : 'rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700'
                          }
                        >
                          {product.totalStock} un.
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-brand-50 px-5 py-4">
                  <h2 className="font-display text-lg text-ink">Top vendas</h2>
                  <span className="text-[10px] text-muted">Confirmadas</span>
                </div>
                {data.topProducts.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-muted">Nenhum produto cadastrado.</p>
                ) : (
                  <div className="divide-y divide-brand-50">
                    {data.topProducts.map((product, index) => (
                      <div key={product.id} className="flex items-center gap-3 px-5 py-3">
                        <span className="w-4 text-center text-[10px] font-bold text-muted">{index + 1}</span>
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-ink">{product.name}</p>
                          <p className="text-[10px] text-muted">{product.category}</p>
                        </div>
                        <span className="text-[11px] font-bold text-ink">{product.salesCount}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="border-t border-brand-50 px-5 py-3 text-[10px] leading-relaxed text-muted">
                  As vendas entram no ranking somente após a confirmação do pedido.
                </p>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
