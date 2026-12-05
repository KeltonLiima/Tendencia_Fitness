import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Mail,
  Package,
  PackageCheck,
  RefreshCw,
  Truck,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { PageHeader } from '@/components/admin/PageHeader';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDateTime,
  getFirstName,
  NEXT_ORDER_STATUSES,
  onlyDigits,
  ORDER_STATUS_LABELS,
} from '@/lib/format';
import { getAdminOrder, updateOrderStatus } from '@/services/admin.service';
import type { Order, OrderStatus } from '@/types';

interface TransitionMeta {
  label: string;
  icon: LucideIcon;
  confirmLabel: string;
  description: string;
  danger?: boolean;
}

function getTransitionMeta(status: OrderStatus): TransitionMeta | null {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Confirmar pedido',
        icon: CheckCircle2,
        confirmLabel: 'Confirmar pedido',
        description:
          'As vendas dos itens serão contabilizadas no ranking de mais vendidos. O estoque já foi reservado na criação do pedido.',
      };
    case 'SHIPPED':
      return {
        label: 'Marcar como enviado',
        icon: Truck,
        confirmLabel: 'Marcar como enviado',
        description:
          'O pedido será marcado como enviado. Combine o código de rastreio e o prazo de entrega com a cliente pelo WhatsApp.',
      };
    case 'DELIVERED':
      return {
        label: 'Marcar como entregue',
        icon: PackageCheck,
        confirmLabel: 'Marcar como entregue',
        description:
          'O pedido será marcado como entregue. Esta ação encerra o fluxo do pedido e não pode ser desfeita.',
      };
    case 'CANCELLED':
      return {
        label: 'Cancelar pedido',
        icon: XCircle,
        confirmLabel: 'Cancelar pedido',
        description:
          'O estoque dos itens será devolvido. Se o pedido já estava confirmado, as vendas também serão estornadas do ranking.',
        danger: true,
      };
    default:
      return null;
  }
}

function customerWhatsAppUrl(order: Order): string | null {
  const digits = onlyDigits(order.customer.phone);
  if (digits.length < 10) return null;
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return buildWhatsAppUrl(
    withCountry,
    `Olá, ${getFirstName(order.customer.name)}! Tudo bem? Estou entrando em contato sobre o seu pedido ${order.orderNumber} na Tendência Fitness.`,
  );
}

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [updating, setUpdating] = useState(false);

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
    getAdminOrder(id)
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

  async function handleStatusChange() {
    if (!order || !pendingStatus) return;
    setUpdating(true);
    try {
      const updated = await updateOrderStatus(order.id, pendingStatus);
      setOrder(updated);
      showToast(`Status atualizado para “${ORDER_STATUS_LABELS[pendingStatus]}”.`);
      setPendingStatus(null);
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <PageLoader label="Carregando pedido..." />;
  }

  if (!order || error) {
    return (
      <div>
        <PageHeader title="Detalhes do pedido" eyebrow="Pedido" backTo="/admin/pedidos" backLabel="Pedidos" />
        <EmptyState
          icon={Package}
          title="Pedido não encontrado"
          description={error || 'Este pedido não está disponível.'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={() => setReloadKey((current) => current + 1)}>
                Tentar novamente
              </Button>
              <Link to="/admin/pedidos" className={buttonStyles('primary', 'md')}>
                Voltar aos pedidos
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const whatsappUrl = customerWhatsAppUrl(order);
  const transitions = NEXT_ORDER_STATUSES[order.status].flatMap((status) => {
    const meta = getTransitionMeta(status);
    return meta ? [{ status, meta }] : [];
  });
  const pendingMeta = pendingStatus ? getTransitionMeta(pendingStatus) : null;

  return (
    <div>
      <PageHeader
        title={order.orderNumber}
        description={`Pedido criado em ${formatDateTime(order.createdAt)} · Última atualização em ${formatDateTime(order.updatedAt)}`}
        eyebrow="Pedido"
        backTo="/admin/pedidos"
        backLabel="Pedidos"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setReloadKey((current) => current + 1)}
              disabled={updating}
            >
              <RefreshCw className="h-4 w-4" /> Atualizar
            </Button>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'md')}>
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp da cliente
              </a>
            ) : null}
          </>
        }
      />

      <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <OrderStatusBadge status={order.status} />
            <span className="text-xs text-muted">
              {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'} · Total{' '}
              <strong className="font-semibold text-ink">{formatCurrency(order.total)}</strong>
            </span>
          </div>

          {transitions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {transitions.map(({ status, meta }) => {
                const Icon = meta.icon;
                return (
                  <Button
                    key={status}
                    variant={meta.danger ? 'outline' : 'primary'}
                    size="sm"
                    className={meta.danger ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : undefined}
                    onClick={() => setPendingStatus(status)}
                  >
                    <Icon className="h-4 w-4" /> {meta.label}
                  </Button>
                );
              })}
            </div>
          ) : (
            <span className="text-xs text-muted">Pedido finalizado — nenhuma ação disponível.</span>
          )}
        </div>

        <div className="mt-5 border-t border-brand-50 pt-5">
          <OrderTimeline status={order.status} />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl text-ink">Itens do pedido</h2>
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700">
                {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'}
              </span>
            </div>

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
                      <p className="line-clamp-2 text-sm font-semibold text-ink">{item.productName}</p>
                      <p className="mt-1 text-xs text-muted">
                        Tam: <span className="font-medium text-ink">{item.size}</span> · Cor:{' '}
                        <span className="font-medium text-ink">{item.color}</span>
                      </p>
                      {!item.productId ? (
                        <p className="mt-1 text-[10px] font-medium text-amber-600">
                          Produto removido do catálogo
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-end justify-between gap-2">
                      <span className="text-xs text-muted">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                        {item.lineDiscount > 0 ? (
                          <span className="ml-2 text-emerald-600">
                            -{formatCurrency(item.lineDiscount)}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-sm font-bold text-ink">{formatCurrency(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-xl text-ink">Cliente</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Nome</dt>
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

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`mailto:${order.customer.email}?subject=${encodeURIComponent(
                  `Pedido ${order.orderNumber} - Tendência Fitness`,
                )}`}
                className={buttonStyles('outline', 'sm')}
              >
                <Mail className="h-4 w-4" /> Enviar e-mail
              </a>
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'sm')}>
                  <WhatsAppIcon className="h-4 w-4" /> Abrir WhatsApp
                </a>
              ) : null}
            </div>

            <p className="mt-4 rounded-xl bg-brand-50/60 p-3 text-xs leading-relaxed text-muted">
              Pagamento, frete e prazo são combinados diretamente com a cliente. Use o WhatsApp para
              enviar o resumo do pedido e confirmar os detalhes da entrega.
            </p>
          </section>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <OrderSummary
            subtotal={order.subtotal}
            discount={order.discount}
            total={order.total}
            title="Resumo financeiro"
          >
            <p className="text-center text-[11px] leading-relaxed text-muted">
              Pedido {order.orderNumber} · {order.itemCount}{' '}
              {order.itemCount === 1 ? 'item' : 'itens'}
            </p>
          </OrderSummary>

          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg text-ink">Histórico</h2>
            <dl className="mt-3 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Criado em</dt>
                <dd className="text-right font-medium text-ink">{formatDateTime(order.createdAt)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Atualizado em</dt>
                <dd className="text-right font-medium text-ink">{formatDateTime(order.updatedAt)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Identificador</dt>
                <dd className="max-w-44 break-all text-right font-mono text-[10px] text-muted">{order.id}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingStatus && pendingMeta)}
        title={pendingMeta ? `${pendingMeta.confirmLabel}?` : 'Atualizar pedido?'}
        description={
          pendingMeta ? (
            <>
              {pendingMeta.description}
              <p className="mt-2 text-xs text-muted">
                Pedido <strong className="font-semibold text-ink">{order.orderNumber}</strong>.
              </p>
            </>
          ) : null
        }
        confirmLabel={pendingMeta?.confirmLabel}
        danger={pendingMeta?.danger}
        loading={updating}
        onConfirm={() => void handleStatusChange()}
        onClose={() => {
          if (!updating) setPendingStatus(null);
        }}
      />
    </div>
  );
}
