import { api } from '@/lib/api';
import type {
  Category,
  AdminUser,
  DashboardData,
  Order,
  OrderStatus,
  Paginated,
  Product,
  StoreSettings,
} from '@/types';

export interface AdminUserPayload {
  name: string; email: string; phone: string; role: 'ADMIN' | 'CUSTOMER'; active: boolean; password?: string;
}

export interface SalesReport {
  startDate: string;
  endDate: string;
  totals: { quantity: number; grossAmount: number; netAmount: number; revenue: number };
  items: Array<{
    productId: string | null;
    productName: string;
    quantity: number;
    grossAmount: number;
    netAmount: number;
  }>;
}

export async function getSalesReport(startDate: string, endDate: string): Promise<SalesReport> {
  const { data } = await api.get<SalesReport>('/admin/reports/sales', {
    params: { startDate, endDate },
  });
  return data;
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  const { data } = await api.get<AdminUser[]>('/admin/users');
  return data;
}

export async function updateAdminUser(id: string, payload: AdminUserPayload): Promise<AdminUser> {
  const { data } = await api.patch<AdminUser>(`/admin/users/${id}`, payload);
  return data;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  description: string;
  categoryId: string;
  originalPrice: number;
  promoPrice?: number | null;
  active: boolean;
  featured: boolean;
  images: Array<{
    url: string;
    publicId?: string | null;
    alt?: string;
    isMain?: boolean;
  }>;
  variants: Array<{
    id?: string;
    size: string;
    color: string;
    stock: number;
  }>;
}

export interface AdminProductListParams {
  search?: string;
  category?: string;
  status?: 'all' | 'active' | 'inactive';
  page?: number;
  limit?: number;
}

export interface AdminOrderListParams {
  status?: OrderStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
}

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>('/admin/dashboard');
  return data;
}

export async function listAdminProducts(
  params: AdminProductListParams,
): Promise<Paginated<Product>> {
  const { data } = await api.get<Paginated<Product>>('/admin/products', { params });
  return data;
}

export async function getAdminProduct(id: string): Promise<Product> {
  const { data } = await api.get<Product>(`/admin/products/${id}`);
  return data;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const { data } = await api.post<Product>('/admin/products', payload);
  return data;
}

export async function updateProduct(id: string, payload: ProductPayload): Promise<Product> {
  const { data } = await api.put<Product>(`/admin/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id: string): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>(`/admin/products/${id}`);
  return data;
}

export async function listAdminCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/admin/categories');
  return data;
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const { data } = await api.post<Category>('/admin/categories', payload);
  return data;
}

export async function updateCategory(id: string, payload: CategoryPayload): Promise<Category> {
  const { data } = await api.put<Category>(`/admin/categories/${id}`, payload);
  return data;
}

export async function deleteCategory(id: string): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>(`/admin/categories/${id}`);
  return data;
}

export async function listAdminOrders(
  params: AdminOrderListParams,
): Promise<Paginated<Order>> {
  const { data } = await api.get<Paginated<Order>>('/admin/orders', { params });
  return data;
}

export async function getAdminOrder(id: string): Promise<Order> {
  const { data } = await api.get<Order>(`/admin/orders/${id}`);
  return data;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const { data } = await api.patch<Order>(`/admin/orders/${id}/status`, { status });
  return data;
}

export async function getAdminSettings(): Promise<StoreSettings> {
  const { data } = await api.get<StoreSettings>('/admin/settings');
  return data;
}

export async function updateSettings(payload: StoreSettings): Promise<StoreSettings> {
  const { data } = await api.put<StoreSettings>('/admin/settings', payload);
  return data;
}

export async function uploadImage(file: File): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<{ url: string; publicId: string }>('/admin/uploads/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return data;
}
