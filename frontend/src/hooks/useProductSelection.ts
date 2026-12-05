import { useEffect, useMemo, useState } from 'react';
import type { Product, ProductVariant } from '@/types';

export function useProductSelection(product: Product | null) {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizes.length === 1 ? product.sizes[0] : '');
    setSelectedColor(product.colors.length === 1 ? product.colors[0] : '');
    setQuantity(1);
  }, [product?.id, product?.sizes, product?.colors]);

  const selectedVariant = useMemo<ProductVariant | null>(() => {
    if (!product || !selectedSize || !selectedColor) return null;
    return (
      product.variants.find(
        (variant) => variant.size === selectedSize && variant.color === selectedColor,
      ) ?? null
    );
  }, [product, selectedSize, selectedColor]);

  const maxQuantity = Math.min(selectedVariant?.stock ?? 0, 99);

  useEffect(() => {
    setQuantity((current) => {
      if (maxQuantity <= 0) return 1;
      return Math.min(current, maxQuantity);
    });
  }, [maxQuantity]);

  function hasStockForSize(size: string): boolean {
    if (!product) return false;
    return product.variants.some(
      (variant) =>
        variant.size === size && variant.stock > 0 && (!selectedColor || variant.color === selectedColor),
    );
  }

  function hasStockForColor(color: string): boolean {
    if (!product) return false;
    return product.variants.some(
      (variant) =>
        variant.color === color && variant.stock > 0 && (!selectedSize || variant.size === selectedSize),
    );
  }

  function chooseSize(size: string) {
    if (!product) return;
    setSelectedSize(size);
    if (selectedColor) {
      const current = product.variants.find(
        (variant) => variant.size === size && variant.color === selectedColor && variant.stock > 0,
      );
      if (!current) {
        const fallback = product.variants.find(
          (variant) => variant.size === size && variant.stock > 0,
        );
        setSelectedColor(fallback?.color ?? '');
      }
    }
  }

  function chooseColor(color: string) {
    if (!product) return;
    setSelectedColor(color);
    if (selectedSize) {
      const current = product.variants.find(
        (variant) => variant.color === color && variant.size === selectedSize && variant.stock > 0,
      );
      if (!current) {
        const fallback = product.variants.find(
          (variant) => variant.color === color && variant.stock > 0,
        );
        setSelectedSize(fallback?.size ?? '');
      }
    }
  }

  return {
    selectedSize,
    selectedColor,
    selectedVariant,
    quantity,
    setQuantity,
    maxQuantity,
    chooseSize,
    chooseColor,
    hasStockForSize,
    hasStockForColor,
    canAdd:
      Boolean(selectedVariant) &&
      Boolean(selectedSize) &&
      Boolean(selectedColor) &&
      (selectedVariant?.stock ?? 0) > 0,
  };
}
