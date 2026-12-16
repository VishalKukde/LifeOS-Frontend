import { api } from '@/lib/api';

export type OrderStatus = 'created' | 'pending_payment' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'created' | 'authorized' | 'captured' | 'failed' | 'cancelled' | 'refunded';

export interface OrderPayment {
  id: string;
  gatewayPaymentId: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  signatureVerified: boolean;
  method: string | null;
  failureCode: string | null;
  failureDescription: string | null;
  capturedAt: string | null;
  refundedAmount: number;
  createdAt: string;
}

/** Amounts are integers in minor currency units (paise for INR). */
export interface Order {
  id: string;
  receipt: string;
  items: { moduleSlug: string; moduleName: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  taxRateBasisPoints: number;
  currency: string;
  billingType: 'one_time' | 'subscription';
  status: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  payment: OrderPayment | null;
  /** Null when no refund policy has been configured. */
  refundPolicy: string | null;
  businessName: string;
}

export interface CheckoutDetails {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string };
}

export interface CheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const billingApi = {
  createOrder: (moduleSlug: string) =>
    api<{ order: Order }>('/orders', { method: 'POST', body: { moduleSlug } }).then((d) => d.order),
  listOrders: () => api<{ orders: Order[] }>('/orders').then((d) => d.orders),
  getOrder: (id: string) => api<{ order: Order }>(`/orders/${id}`).then((d) => d.order),
  startPayment: (orderId: string) =>
    api<CheckoutDetails>('/payments/razorpay/create-order', { method: 'POST', body: { orderId } }),
  /** Sends the checkout result for server-side verification. A redirect or callback alone proves nothing. */
  verify: (body: CheckoutResponse) =>
    api<{ order: Order }>('/payments/razorpay/verify', { method: 'POST', body }).then((d) => d.order),
  reconcile: (orderId: string) =>
    api<{ order: Order }>('/payments/razorpay/reconcile', { method: 'POST', body: { orderId } }).then((d) => d.order),
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  created: 'Awaiting payment',
  pending_payment: 'Payment pending',
  paid: 'Paid',
  failed: 'Payment failed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

/** "18%" for 1800 basis points; null when no tax is configured. */
export function taxRateLabel(basisPoints: number): string | null {
  if (basisPoints <= 0) return null;
  return `${(basisPoints / 100).toFixed(2).replace(/\.?0+$/, '')}%`;
}
