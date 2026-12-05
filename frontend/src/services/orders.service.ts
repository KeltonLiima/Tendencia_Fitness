import { api } from '@/lib/api';
import type { CartValidation, Order } from '@/types';

export interface OrderPayload {
  items: Array<{ variantId: string; quantity: number }>;
  paymentMethod: 'CASH' | 'PIX' | 'CREDIT_CARD';
  fulfillmentMethod: 'UBER_MOTO' | 'STORE_PICKUP';
  destinationAddress: string;
}

export async function validateCart(items: OrderPayload['items']): Promise<CartValidation> {
  const { data } = await api.post<CartValidation>('/cart/validate', { items });
  return data;
}

export async function createOrder(payload: OrderPayload): Promise<Order> {
  const { data } = await api.post<Order>('/orders', payload);
  return data;
}

export async function listMyOrders(): Promise<Order[]> {
  const { data } = await api.get<Order[]>('/orders/my');
  return data;
}

export async function getMyOrder(id: string): Promise<Order> {
  const { data } = await api.get<Order>(`/orders/my/${id}`);
  return data;
}
