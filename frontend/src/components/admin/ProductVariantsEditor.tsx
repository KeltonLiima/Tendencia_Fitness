import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import type { ProductFormVariant } from './productForm.types';

interface ProductVariantsEditorProps {
  variants: ProductFormVariant[];
  onChange: (variants: ProductFormVariant[]) => void;
}

export function ProductVariantsEditor({ variants, onChange }: ProductVariantsEditorProps) {
  const totalStock = variants.reduce((sum, variant) => {
    const stock = Number(variant.stock);
    return sum + (Number.isFinite(stock) && stock > 0 ? stock : 0);
  }, 0);

  function update(index: number, field: 'size' | 'color' | 'stock', value: string) {
    onChange(variants.map((variant, current) => (current === index ? { ...variant, [field]: value } : variant)));
  }

  function add() {
    onChange([...variants, { size: '', color: '', stock: '0' }]);
  }

  function remove(index: number) {
    onChange(variants.filter((_, current) => current !== index));
  }

  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-ink">Tamanhos, cores e estoque</h2>
          <p className="mt-1 text-xs text-muted">
            Cada combinação de tamanho e cor é uma variação com estoque próprio. O estoque é
            decrementado ao criar o pedido.
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold text-brand-700">
          {totalStock} unidade(s) no total
        </span>
      </div>

      <div className="mt-4 hidden gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-muted sm:grid sm:grid-cols-[1fr_1fr_120px_40px]">
        <span>Tamanho</span>
        <span>Cor</span>
        <span>Estoque</span>
        <span />
      </div>

      <div className="mt-2 space-y-2">
        {variants.map((variant, index) => (
          <div
            key={variant.id ?? `new-${index}`}
            className="grid gap-2 rounded-xl border border-brand-50 bg-brand-50/30 p-2 sm:grid-cols-[1fr_1fr_120px_40px] sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
          >
            <Input
              value={variant.size}
              onChange={(event) => update(index, 'size', event.target.value)}
              placeholder="Tamanho (ex.: M)"
              aria-label={`Tamanho da variação ${index + 1}`}
              maxLength={20}
            />
            <Input
              value={variant.color}
              onChange={(event) => update(index, 'color', event.target.value)}
              placeholder="Cor (ex.: Preto)"
              aria-label={`Cor da variação ${index + 1}`}
              maxLength={40}
            />
            <Input
              type="number"
              min={0}
              max={100000}
              step={1}
              value={variant.stock}
              onChange={(event) => update(index, 'stock', event.target.value)}
              placeholder="0"
              aria-label={`Estoque da variação ${index + 1}`}
            />
            <button
              type="button"
              onClick={() => remove(index)}
              className="grid h-10 w-10 place-items-center justify-self-end rounded-xl text-muted transition hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Remover variação ${index + 1}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {variants.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-brand-200 bg-brand-50/40 px-4 py-5 text-center text-xs text-muted">
          Adicione pelo menos uma variação de tamanho e cor.
        </p>
      ) : null}

      <Button type="button" variant="outline" size="sm" onClick={add} className="mt-3">
        <Plus className="h-4 w-4" /> Adicionar variação
      </Button>
    </section>
  );
}
