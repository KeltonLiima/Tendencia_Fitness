import type { ReactNode } from 'react';
import { formatCurrency } from '@/lib/format';

interface OrderSummaryProps {
  subtotal: number;
  discount: number;
  total: number;
  children?: ReactNode;
  title?: string;
}

export function OrderSummary({ subtotal, discount, total, children, title = 'Resumo do pedido' }: OrderSummaryProps) {
  return (
    <aside className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft">
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">Subtotal</dt>
          <dd className="font-semibold text-ink">{formatCurrency(subtotal)}</dd>
        </div>
        {discount > 0 ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Desconto</dt>
            <dd className="font-semibold text-emerald-700">- {formatCurrency(discount)}</dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">Entrega</dt>
          <dd className="text-right text-xs font-medium text-muted">Combinada pelo WhatsApp</dd>
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-brand-50 pt-4">
          <dt className="font-semibold text-ink">Total</dt>
          <dd className="font-display text-2xl font-semibold text-ink">{formatCurrency(total)}</dd>
        </div>
      </dl>
      {children ? <div className="mt-6 space-y-3">{children}</div> : null}
      <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
        O pedido é registrado como <strong className="font-semibold text-ink">aguardando confirmação</strong>. O pagamento
        e a entrega são combinados diretamente pelo WhatsApp.
      </p>
    </aside>
  );
}
