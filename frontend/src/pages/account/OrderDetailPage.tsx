import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Package } from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { getMyOrder } from '@/services/orders.service';
import type { Order } from '@/types';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useDocumentTitle(order ? `Pedido ${order.orderNumber}` : 'Detalhes do pedido');

  useEffect(() => {
    if (!id) {
      setError('Pedido inválido.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    getMyOrder(id)
      .then((result) => {
        if (active) setOrder(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return <PageLoader label="Carregando pedido..." />;
  }

  if (!order || error) {
    return (
      <div className="container-page section-space">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={Package}
            title="Pedido não encontrado"
            description={error || 'Este pedido não está disponível na sua conta.'}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={() => setReloadKey((current) => current + 1)}>
                  Tentar novamente
                </Button>
                <Link to="/meus-pedidos" className={buttonStyles('primary', 'md')}>
                  Ver meus pedidos
                </Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <Link
        to="/meus-pedidos"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Meus pedidos
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
            Detalhes do pedido
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl text-ink sm:text-4xl">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-2 text-xs text-muted">
            Criado em {formatDateTime(order.createdAt)} · Atualizado em {formatDateTime(order.updatedAt)}
          </p>
        </div>
        {order.whatsappUrl ? (
          <a href={order.whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'md')}>
            <WhatsAppIcon className="h-4 w-4" /> Falar sobre o pedido
          </a>
        ) : null}
      </div>

      <div className="mb-8 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="mb-4 font-display text-xl text-ink">Acompanhe o status</h2>
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-display text-xl text-ink">Itens do pedido</h2>
            <div className="mt-4 divide-y divide-brand-50">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div>
                      {item.productId ? (
                        <Link
                          to={`/produto/${item.productSlug}`}
                          className="line-clamp-2 text-sm font-semibold text-ink transition hover:text-brand-700"
                        >
                          {item.productName}
                        </Link>
                      ) : (
                        <p className="line-clamp-2 text-sm font-semibold text-ink">{item.productName}</p>
                      )}
                      <p className="mt-1 text-xs text-muted">
                        Tam: <span className="font-medium text-ink">{item.size}</span> · Cor:{' '}
                        <span className="font-medium text-ink">{item.color}</span>
                      </p>
                    </div>
                    <div className="flex items-end justify-between gap-2">
                      <span className="text-xs text-muted">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </span>
                      <span className="text-sm font-bold text-ink">{formatCurrency(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-display text-xl text-ink">Dados do pedido</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Cliente</dt>
                <dd className="mt-1 font-medium text-ink">{order.customer.name}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">WhatsApp</dt>
                <dd className="mt-1 font-medium text-ink">{order.customer.phone}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">E-mail</dt>
                <dd className="mt-1 break-all font-medium text-ink">{order.customer.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Pagamento</dt>
                <dd className="mt-1 font-medium text-ink">{{ CASH: 'Espécie', PIX: 'Pix', CREDIT_CARD: 'Cartão de crédito com acréscimo' }[order.paymentMethod]}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Retirada</dt>
                <dd className="mt-1 font-medium text-ink">{{ UBER_MOTO: 'Moto Uber', STORE_PICKUP: 'Retirada na Loja' }[order.fulfillmentMethod]}</dd>
              </div>
              {order.destinationAddress ? <div className="sm:col-span-2"><dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Endereço de destino</dt><dd className="mt-1 font-medium text-ink">{order.destinationAddress}</dd></div> : null}
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50/60 p-3 text-xs leading-relaxed text-muted">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              Pagamento, frete e prazo de entrega são combinados diretamente com a loja pelo WhatsApp.
            </p>
          </section>
        </div>

        <OrderSummary
          subtotal={order.subtotal}
          discount={order.discount}
          total={order.total}
          title="Resumo"
        >
          {order.whatsappUrl ? (
            <a href={order.whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'md', 'w-full')}>
              <WhatsAppIcon className="h-4 w-4" /> Abrir conversa
            </a>
          ) : null}
          <p className="text-center text-[11px] leading-relaxed text-muted">
            Pedido {order.orderNumber} · {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'}
          </p>
        </OrderSummary>
      </div>
    </div>
  );
}
