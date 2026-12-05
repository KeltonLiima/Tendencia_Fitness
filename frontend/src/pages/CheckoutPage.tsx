import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Lock,
  ShoppingBag,
  UserRound,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader, Spinner } from '@/components/ui/Feedback';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import { createOrder, validateCart } from '@/services/orders.service';
import type { CartValidation, Order } from '@/types';

export function CheckoutPage() {
  useDocumentTitle('Finalizar pedido');
  const { user } = useAuth();
  const { items, subtotal, discount, total, clearCart, applyValidation } = useCart();
  const { showToast } = useToast();
  const [validation, setValidation] = useState<CartValidation | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');
  const [created, setCreated] = useState<Order | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'PIX' | 'CREDIT_CARD'>('PIX');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'UBER_MOTO' | 'STORE_PICKUP'>('UBER_MOTO');
  const [destinationAddress, setDestinationAddress] = useState('');

  useEffect(() => {
    if (items.length === 0) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setValidationError('');

    validateCart(items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })))
      .then((result) => {
        if (!active) return;
        setValidation(result);
        applyValidation(result.items);
      })
      .catch((requestError: unknown) => {
        if (active) setValidationError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, applyValidation]);

  useEffect(() => {
    if (!created?.whatsappUrl) return;
    const timer = window.setTimeout(() => {
      window.location.assign(created.whatsappUrl as string);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [created]);

  async function handleCreateOrder() {
    if (!items.length || creating) return;
    setCreating(true);
    setError('');
    try {
      const order = await createOrder({
        items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        paymentMethod,
        fulfillmentMethod,
        destinationAddress: fulfillmentMethod === 'UBER_MOTO' ? destinationAddress.trim() : '',
      });
      clearCart();
      setCreated(order);
      showToast(`Pedido ${order.orderNumber} registrado com sucesso!`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setReloadKey((current) => current + 1);
    } finally {
      setCreating(false);
    }
  }

  if (!user) {
    return <PageLoader label="Carregando seus dados..." />;
  }

  if (created) {
    return (
      <div className="container-page section-space">
        <div className="mx-auto max-w-xl rounded-3xl border border-brand-100 bg-white p-7 text-center shadow-soft sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-600">
            Pedido registrado
          </p>
          <h1 className="mt-2 font-display text-3xl text-ink">Tudo certo, {user.name.split(' ')[0]}!</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Seu pedido <strong className="font-semibold text-ink">{created.orderNumber}</strong> foi
            criado com status <strong className="font-semibold text-ink">aguardando confirmação</strong>.
            Estamos abrindo o WhatsApp com o resumo para combinar pagamento e entrega.
          </p>
          <p className="mt-4 font-display text-2xl text-ink">{formatCurrency(created.total)}</p>

          {created.whatsappUrl ? (
            <>
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
                <Spinner className="h-4 w-4" /> Abrindo o WhatsApp automaticamente...
              </div>
              <a
                href={created.whatsappUrl}
                className={buttonStyles('whatsapp', 'lg', 'mt-4 w-full')}
              >
                <WhatsAppIcon className="h-5 w-5" /> Abrir WhatsApp agora
              </a>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              O WhatsApp da loja ainda não está configurado. Guarde o número do seu pedido e fale com
              a administração para finalizar.
            </div>
          )}

          <Link
            to={`/meus-pedidos/${created.id}`}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-900"
          >
            Ver detalhes do pedido <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page section-space">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={ShoppingBag}
            title="Não há itens para finalizar"
            description="Adicione peças ao carrinho para concluir seu pedido."
            action={
              <Link to="/produtos" className={buttonStyles('primary', 'lg')}>
                Ver produtos <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const issues = validation?.items.filter((item) => !item.available) ?? [];
  const blocked = loading || Boolean(validationError) || Boolean(validation?.hasIssues);

  return (
    <div className="container-page py-8 md:py-12">
      <nav className="mb-6 flex items-center gap-1.5 text-[11px] font-medium text-muted" aria-label="Etapas do pedido">
        <Link to="/carrinho" className="transition hover:text-ink">
          Carrinho
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-ink">Finalizar pedido</span>
        <ChevronRight className="h-3 w-3" />
        <span>WhatsApp</span>
      </nav>

      <div className="mb-8">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
          Checkout
        </p>
        <h1 className="font-display text-4xl text-ink">Finalizar pedido</h1>
        <p className="mt-1.5 text-sm text-muted">
          Confira os itens e seus dados. O pedido será registrado como aguardando confirmação.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="space-y-6">
          <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <UserRound className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl text-ink">Seus dados</h2>
                  <p className="text-[11px] text-muted">Usados para identificar o pedido no WhatsApp.</p>
                </div>
              </div>
              <Link
                to="/minha-conta"
                className="text-xs font-semibold text-brand-700 transition hover:text-brand-900"
              >
                Editar
              </Link>
            </div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">Nome</dt>
                <dd className="mt-1 font-medium text-ink">{user.name}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">E-mail</dt>
                <dd className="mt-1 break-all font-medium text-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">WhatsApp</dt>
                <dd className="mt-1 font-medium text-ink">{user.phone}</dd>
              </div>
            </dl>
          </section>

          <section className="space-y-5 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            <div>
              <h2 className="font-display text-xl text-ink">Pagamento e retirada</h2>
              <p className="mt-1 text-xs text-muted">Escolha como prefere pagar e receber seu pedido.</p>
            </div>
            <fieldset>
              <legend className="mb-2 text-xs font-bold text-ink">Forma de pagamento</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {([['CASH', 'Espécie'], ['PIX', 'Pix'], ['CREDIT_CARD', 'Cartão de crédito (com acréscimo)']] as const).map(([value, label]) => (
                  <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-brand-100 p-3 text-xs text-ink">
                    <input type="radio" name="paymentMethod" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-xs font-bold text-ink">Tipo de retirada</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {([['UBER_MOTO', 'Moto Uber'], ['STORE_PICKUP', 'Retirada na Loja']] as const).map(([value, label]) => (
                  <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-brand-100 p-3 text-xs text-ink">
                    <input type="radio" name="fulfillmentMethod" value={value} checked={fulfillmentMethod === value} onChange={() => setFulfillmentMethod(value)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            {fulfillmentMethod === 'UBER_MOTO' ? (
              <label className="block text-xs font-bold text-ink" htmlFor="destination-address">
                Endereço de destino
                <textarea id="destination-address" required rows={3} value={destinationAddress} onChange={(event) => setDestinationAddress(event.target.value)} placeholder="Rua, número, bairro, cidade e complemento" className="mt-2 w-full rounded-xl border border-brand-100 p-3 text-sm font-normal outline-none focus:border-brand-400" />
              </label>
            ) : null}
          </section>

          <section className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-ink">Itens do pedido</h2>
              <Link to="/carrinho" className="text-xs font-semibold text-brand-700 hover:text-brand-900">
                Editar carrinho
              </Link>
            </div>
            <div className="mt-4 divide-y divide-brand-50">
              {items.map((item) => (
                <div key={item.variantId} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div>
                      <p className="line-clamp-2 text-sm font-semibold text-ink">{item.name}</p>
                      <p className="mt-1 text-xs text-muted">
                        Tam: <span className="font-medium text-ink">{item.size}</span> · Cor:{' '}
                        <span className="font-medium text-ink">{item.color}</span>
                      </p>
                    </div>
                    <div className="flex items-end justify-between gap-2">
                      <span className="text-xs text-muted">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </span>
                      <span className="text-sm font-bold text-ink">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-brand-50/40 p-5 text-sm text-muted sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg text-ink">
              <Lock className="h-4 w-4 text-brand-600" /> Como funciona
            </h2>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed">
              <li>
                <span className="font-semibold text-ink">1.</span> O pedido é registrado com status
                aguardando confirmação e o estoque é reservado.
              </li>
              <li>
                <span className="font-semibold text-ink">2.</span> Você é direcionada ao WhatsApp com
                todos os detalhes para combinar pagamento e entrega.
              </li>
              <li>
                <span className="font-semibold text-ink">3.</span> A loja confirma a disponibilidade e
                atualiza o status em “Meus pedidos”.
              </li>
            </ol>
          </section>
        </div>

        <div className="space-y-4">
          {error ? (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}

          {validationError ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>Não foi possível verificar o estoque agora. Tente novamente para continuar.</p>
              </div>
              <button
                type="button"
                onClick={() => setReloadKey((current) => current + 1)}
                className="self-start text-xs font-bold underline underline-offset-4"
              >
                Verificar novamente
              </button>
            </div>
          ) : null}

          {validation?.hasIssues ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Alguns itens precisam de ajuste:</p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {issues.map((issue) => (
                      <li key={issue.variantId}>
                        <span className="font-semibold">{issue.productName ?? 'Item'}:</span>{' '}
                        {issue.message ?? 'indisponível.'}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/carrinho"
                    className="mt-3 inline-block text-xs font-bold underline underline-offset-4"
                  >
                    Voltar ao carrinho
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          <OrderSummary subtotal={subtotal} discount={discount} total={total} title="Resumo do pedido">
            <Button
              onClick={() => void handleCreateOrder()}
              loading={creating}
              disabled={blocked || (fulfillmentMethod === 'UBER_MOTO' && !destinationAddress.trim())}
              size="lg"
              className="w-full"
            >
              {loading ? 'Verificando estoque...' : 'Confirmar e abrir WhatsApp'}
              {!creating && !loading ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
            <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
              <p>
                Ao confirmar, o pedido é registrado no site. Nenhum pagamento é processado aqui; tudo é
                combinado pelo WhatsApp.
              </p>
            </div>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
