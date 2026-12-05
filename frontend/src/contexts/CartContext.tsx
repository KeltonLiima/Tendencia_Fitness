import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, CartValidationItem } from '@/types';

const CART_KEY = 'tendencia.cart.v1';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  addItem: (item: CartItem, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  applyValidation: (items: CartValidationItem[]) => void;
  getMaxQuantity: (variantId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).variantId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((item: CartItem, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((cartItem) => cartItem.variantId === item.variantId);
      if (existing) {
        const max = Math.min(item.stock, 99);
        return current.map((cartItem) =>
          cartItem.variantId === item.variantId
            ? {
                ...cartItem,
                ...item,
                quantity: Math.min(cartItem.quantity + quantity, max),
              }
            : cartItem,
        );
      }
      return [...current, { ...item, quantity: Math.min(quantity, item.stock, 99) }];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.max(0, Math.min(quantity, item.stock, 99)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const applyValidation = useCallback((validated: CartValidationItem[]) => {
    setItems((current) =>
      current.map((item) => {
        const match = validated.find((entry) => entry.variantId === item.variantId);
        if (!match) {
          return { ...item, stock: 0 };
        }
        return {
          ...item,
          stock: match.stock,
          unitPrice: match.unitPrice ?? item.unitPrice,
          originalPrice: match.originalPrice ?? item.originalPrice,
        };
      }),
    );
  }, []);

  const getMaxQuantity = useCallback(
    (variantId: string) => {
      const item = items.find((entry) => entry.variantId === variantId);
      return Math.min(item?.stock ?? 0, 99);
    },
    [items],
  );

  const totals = useMemo(() => {
    const subtotal = round(items.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0));
    const total = round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
    return {
      subtotal,
      total,
      discount: round(subtotal - total),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ...totals,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyValidation,
      getMaxQuantity,
    }),
    [items, totals, addItem, updateQuantity, removeItem, clearCart, applyValidation, getMaxQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart deve ser usado dentro de CartProvider.');
  }
  return context;
}
