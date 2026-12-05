import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState, Spinner } from '@/components/ui/Feedback';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { CartItemRow } from '@/components/cart/CartItemRow';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { buildWhatsAppUrl } from '@/lib/format';
import { validateCart } from '@/services/orders.service';
import type { CartValidation } from '@/types';

export function CartPage() {
  useDocumentTitle('Carrinho');
  const {
    items,
    itemCount,
    subtotal,
    discount,
    total,
    updateQuantity,
    removeItem,
    clearCart,
    applyValidation,
  } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const [validation, setValidation] = useState<CartValidation | null>(null);
  const [checking, setChecking] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const validationKey = items.map((item) => `${item.variantId}:${item.quantity}`).join('|');

  useEffect(() => {
    if (items.length === 0) {
      setValidation(null);
      setChecking(false);
      setValidationError('');
      return;
    }

    let active = true;
    setChecking(true);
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
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [validationKey, reloadKey, applyValidation]);

  const issues = validation?.items.filter((item) => !item.available) ?? [];
  const hasIssues = Boolean(validation?.hasIssues);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Estou montando meu pedido na ${settings.storeName} e gostaria de ajuda.`,
  );

  if (items.length === 0) {
    return (
      <div className="container-page section-space">
        <div className="mx-auto max-w-2xl">
          <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
            Seu carrinho
          </p>
          <h1 className="mb-8 text-center font-display text-4xl text-ink">Carrinho vazio</h1>
          <EmptyState
            icon={ShoppingBag}
            title="Seu próximo look começa aqui"
            description="Explore a coleção, escolha tamanho e cor e adicione suas peças favoritas ao carrinho."
            action={
              <Link to="/produtos" className={buttonStyles('primary', 'lg')}>
                Explorar produtos <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const isCustomer = user?.role === 'CUSTOMER';
  const checkoutDisabled = checking || hasIssues;
  const checkoutHref = user ? '/checkout' : '/login?redirect=%2Fcheckout';

  return (
    <div className="container-page py-8 md:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
            Sacola
          </p>
          <h1 className="font-display text-4xl text-ink">Seu carrinho</h1>
          <p className="mt-1.5 text-sm text-muted">
            {itemCount} {itemCount === 1 ? 'item selecionado' : 'itens selecionados'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setClearOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> Limpar carrinho
        </button>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-10">
        <div>
          <div className="rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-7">
            {items.map((item) => (
              <CartItemRow
                key={item.variantId}
                item={item}
                onQuantityChange={(quantity) => updateQuantity(item.variantId, quantity)}
                onRemove={() => removeItem(item.variantId)}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/produtos"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
            >
              <ArrowRight className="h-4 w-4 rotate-180" /> Continuar comprando
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
              {checking ? (
                <>
                  <Spinner className="h-3.5 w-3.5" /> Verificando estoque e preços...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" /> Estoque e preços verificados
                </>
              )}
            </span>
          </div>

          {validationError ? (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Não foi possível verificar o estoque agora. Você pode tentar novamente ou seguir
                  para o checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReloadKey((current) => current + 1)}
                className="shrink-0 text-xs font-bold underline underline-offset-4"
              >
                Tentar novamente
              </button>
            </div>
          ) : null}

          {hasIssues ? (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Revise os itens antes de finalizar:</p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {issues.map((issue) => (
                      <li key={issue.variantId}>
                        <span className="font-semibold">
                          {issue.productName ?? 'Item indisponível'}
                          {issue.size ? ` (${issue.size} / ${issue.color})` : ''}:
                        </span>{' '}
                        {issue.message ?? 'Este item não está mais disponível.'}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <OrderSummary subtotal={subtotal} discount={discount} total={total}>
          {hasIssues ? (
            <Button disabled className="w-full">
              Ajuste os itens para continuar
            </Button>
          ) : user && !isCustomer ? (
            <Button disabled className="w-full">
              Use uma conta de cliente
            </Button>
          ) : (
            <Link
              to={checkoutHref}
              aria-disabled={checkoutDisabled}
              className={buttonStyles(
                'primary',
                'lg',
                checkoutDisabled ? 'pointer-events-none w-full opacity-50' : 'w-full',
              )}
            >
              {user ? 'Finalizar pedido' : 'Entrar para finalizar'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <p>
              Você será direcionada ao WhatsApp com o resumo do pedido. O pagamento e a entrega são
              combinados diretamente com a loja.
            </p>
          </div>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              <WhatsAppIcon className="h-4 w-4" /> Preciso de ajuda com meu pedido
            </a>
          ) : null}
        </OrderSummary>
      </div>

      <ConfirmDialog
        open={clearOpen}
        title="Limpar carrinho?"
        description="Todos os itens selecionados serão removidos. Você poderá adicioná-los novamente depois."
        confirmLabel="Limpar carrinho"
        danger
        onConfirm={() => {
          clearCart();
          setClearOpen(false);
        }}
        onClose={() => setClearOpen(false)}
      />
    </div>
  );
}
