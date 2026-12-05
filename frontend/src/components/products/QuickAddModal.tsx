import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { VariantSelector } from './VariantSelector';
import { useProductSelection } from '@/hooks/useProductSelection';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import type { Product } from '@/types';

interface QuickAddModalProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

export function QuickAddModal({ product, open, onClose }: QuickAddModalProps) {
  const selection = useProductSelection(product);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (!selection.selectedVariant) {
      showToast('Selecione tamanho e cor antes de adicionar.', 'error');
      return;
    }

    addItem(
      {
        variantId: selection.selectedVariant.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        imageUrl: product.mainImage,
        size: selection.selectedVariant.size,
        color: selection.selectedVariant.color,
        unitPrice: product.price,
        originalPrice: product.originalPrice,
        stock: selection.selectedVariant.stock,
        quantity: 1,
      },
      selection.quantity,
    );
    setAdded(true);
    showToast(`${product.name} foi adicionado ao carrinho.`);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 450);
  }

  return (
    <Modal open={open} onClose={onClose} title="Adicionar ao carrinho" size="lg">
      <div className="grid gap-6 sm:grid-cols-[190px_1fr]">
        <div className="overflow-hidden rounded-2xl bg-brand-50">
          {product.mainImage ? (
            <img
              src={product.mainImage}
              alt={product.name}
              className="aspect-[3/4] h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600">
            {product.category.name}
          </p>
          <h3 className="mt-1 font-display text-2xl leading-tight text-ink">{product.name}</h3>
          <Price
            price={product.price}
            originalPrice={product.originalPrice}
            discountPercent={product.discountPercent}
            className="mt-2"
          />

          <div className="mt-5">
            <VariantSelector product={product} {...selection} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={selection.quantity}
              onChange={selection.setQuantity}
              max={Math.max(1, selection.maxQuantity)}
              className={selection.maxQuantity <= 0 ? 'pointer-events-none opacity-50' : ''}
            />
            <Button
              onClick={handleAdd}
              disabled={!selection.canAdd || added}
              className="flex-1"
            >
              {added ? 'Adicionado!' : 'Adicionar ao carrinho'}
              {!added ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
