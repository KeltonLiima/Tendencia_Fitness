import { cn, ORDER_STATUS_CLASSES, ORDER_STATUS_LABELS } from '@/lib/format';
import type { OrderStatus } from '@/types';

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset',
        ORDER_STATUS_CLASSES[status],
        className,
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
