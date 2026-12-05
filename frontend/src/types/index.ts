export type Role = 'ADMIN' | 'CUSTOMER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface AdminUser extends User {
  active: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  active: boolean;
  productCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id?: string;
  url: string;
  alt?: string | null;
  isMain: boolean;
  position?: number;
  publicId?: string | null;
}

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  originalPrice: number;
  promoPrice: number | null;
  price: number;
  discountPercent: number;
  active: boolean;
  featured: boolean;
  salesCount: number;
  totalStock: number;
  inStock: boolean;
  sizes: string[];
  colors: string[];
  mainImage: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type OrderStatus =
  | 'AWAITING_CONFIRMATION'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  id: string;
  productId: string | null;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  lineTotal: number;
  lineDiscount: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  paymentMethod: 'CASH' | 'PIX' | 'CREDIT_CARD';
  fulfillmentMethod: 'UBER_MOTO' | 'STORE_PICKUP';
  destinationAddress: string;
  items: OrderItem[];
  itemCount: number;
  whatsappUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  size: string;
  color: string;
  unitPrice: number;
  originalPrice: number;
  stock: number;
  quantity: number;
}

export interface CartValidationItem {
  variantId: string;
  productId: string | null;
  productName: string | null;
  productSlug: string | null;
  imageUrl: string | null;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number | null;
  originalPrice: number | null;
  lineTotal: number | null;
  stock: number;
  available: boolean;
  active: boolean;
  message: string | null;
}

export interface CartValidation {
  items: CartValidationItem[];
  subtotal: number;
  discount: number;
  total: number;
  hasIssues: boolean;
}

export interface BannerSettings {
  imageUrl: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  active?: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsapp: string;
  email: string;
  instagram: string;
  address: string;
  logoUrl: string;
  heroSlides: BannerSettings[];
  promoBanners: BannerSettings[];
}

export interface DashboardData {
  stats: {
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    awaitingOrders: number;
    lowStockCount: number;
  };
  lowStockProducts: Array<{
    id: string;
    name: string;
    imageUrl: string | null;
    totalStock: number;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    category: string;
    imageUrl: string | null;
    salesCount: number;
    totalStock: number;
    price: number;
    active: boolean;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: OrderStatus;
    itemCount: number;
    createdAt: string;
  }>;
}
