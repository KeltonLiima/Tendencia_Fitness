import { api } from '@/lib/api';
import type { Category, Paginated, Product, StoreSettings } from '@/types';

export interface ProductListParams {
  search?: string;
  category?: string;
  featured?: boolean;
  sort?: 'newest' | 'best_sellers' | 'name';
  page?: number;
  limit?: number;
}

export async function listProducts(params: ProductListParams = {}): Promise<Paginated<Product>> {
  const { data } = await api.get<Paginated<Product>>('/products', { params });
  return data;
}

export async function getProduct(slug: string): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${slug}`);
  return data;
}

export async function listCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/categories');
  return data;
}

export async function getSettings(): Promise<StoreSettings> {
  const { data } = await api.get<StoreSettings>('/settings');
  return data;
}
