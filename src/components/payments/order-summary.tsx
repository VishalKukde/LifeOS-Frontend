import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABEL, taxRateLabel, type Order, type OrderStatus } from '@/modules/billing/billing.api';

const STATUS_STYLE: Record<OrderStatus, string> = {
  created: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  pending_payment: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  failed: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  cancelled: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  refunded: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', STATUS_STYLE[status])}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

function Row({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 py-2', strong && 'border-t border-neutral-200 pt-3 text-base font-semibold dark:border-neutral-800')}>
      <dt className={cn(!strong && 'text-neutral-600 dark:text-neutral-400')}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/** Line items, tax, discount and the final payable amount. All figures come from the server. */
export function OrderSummary({ order }: { order: Order }) {
  const rate = taxRateLabel(order.taxRateBasisPoints);
  const money = (n: number) => formatMoney(n, order.currency);
  return (
    <div>
      <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
        {order.items.map((item) => (
          <li key={item.moduleSlug} className="flex items-start justify-between gap-4 py-3 first:pt-0">
            <div className="min-w-0">
              <p className="font-medium">{item.moduleName}</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                {order.billingType === 'one_time' ? 'One-time purchase' : 'Subscription'} · Qty {item.quantity}
              </p>
            </div>
            <p className="shrink-0 tabular-nums">{money(item.unitPrice * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-2 text-sm">
        <Row label="Subtotal" value={money(order.subtotal)} />
        <Row
          label={rate ? `Tax (${rate})` : 'Tax'}
          value={rate ? money(order.taxAmount) : <span className="text-neutral-500 dark:text-neutral-400">Not applied</span>}
        />
        {order.discountAmount > 0 && <Row label="Discount" value={`−${money(order.discountAmount)}`} />}
        <Row label="Total payable" value={money(order.totalAmount)} strong />
      </dl>
      <p className="mt-1 text-right text-xs text-neutral-500 dark:text-neutral-400">Currency: {order.currency}</p>
    </div>
  );
}
