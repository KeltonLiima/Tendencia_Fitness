import type { OrderStatus } from '@/types';
import { Ban, Check } from 'lucide-react';
import { cn } from '@/lib/format';

const steps: Array<{ status: OrderStatus; label: string; description: string }> = [
  {
    status: 'AWAITING_CONFIRMATION',
    label: 'Aguardando confirmação',
    description: 'Pedido registrado',
  },
  { status: 'CONFIRMED', label: 'Confirmado', description: 'Disponibilidade validada' },
  { status: 'SHIPPED', label: 'Enviado', description: 'A caminho de você' },
  { status: 'DELIVERED', label: 'Entregue', description: 'Pedido concluído' },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        <Ban className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Pedido cancelado</p>
          <p className="mt-1 text-xs leading-relaxed">
            Este pedido foi cancelado. Se ele havia sido confirmado, o estoque foi reposto e as vendas
            foram revertidas. Em caso de dúvidas, fale com a loja pelo WhatsApp.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.status === status),
  );
  const progress = ((currentIndex + 1) / steps.length) * 100;

  return (
    <div>
      <div className="h-1.5 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <ol className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {steps.map((step, index) => {
          const done = index <= currentIndex;
          const current = index === currentIndex;
          return (
            <li key={step.status}>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                    done ? 'bg-brand-600 text-white' : 'bg-brand-50 text-muted',
                    current && 'ring-4 ring-brand-100',
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <span
                  className={cn(
                    'text-[11px] font-bold leading-tight',
                    done ? 'text-ink' : 'text-muted',
                  )}
                >
                  {step.label}
                </span>
              </div>
              <p className="mt-1.5 pl-8 text-[10px] text-muted">{step.description}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
