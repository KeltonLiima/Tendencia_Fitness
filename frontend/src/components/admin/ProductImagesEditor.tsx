import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Link2,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { ImageUploadButton } from './ImageUploadButton';
import type { ProductFormImage } from './productForm.types';
import { useToast } from '@/contexts/ToastContext';
import { cn } from '@/lib/format';

interface ProductImagesEditorProps {
  images: ProductFormImage[];
  onChange: (images: ProductFormImage[]) => void;
}

const URL_PATTERN = /^(https?:\/\/|\/).+/i;

export function ProductImagesEditor({ images, onChange }: ProductImagesEditorProps) {
  const { showToast } = useToast();
  const [urlInput, setUrlInput] = useState('');

  function addUrl() {
    const url = urlInput.trim();
    if (!url) return;
    if (images.length >= 8) {
      showToast('Você pode adicionar no máximo 8 imagens.', 'error');
      return;
    }
    if (!URL_PATTERN.test(url)) {
      showToast('Informe uma URL de imagem válida.', 'error');
      return;
    }
    if (images.some((image) => image.url === url)) {
      showToast('Esta imagem já foi adicionada.', 'error');
      return;
    }
    onChange([...images, { url, isMain: images.length === 0 }]);
    setUrlInput('');
  }

  function handleUploaded(uploaded: { url: string; publicId: string }) {
    if (images.length >= 8) {
      showToast('Você pode adicionar no máximo 8 imagens.', 'error');
      return;
    }
    if (images.some((image) => image.url === uploaded.url)) {
      showToast('Esta imagem já foi adicionada.', 'error');
      return;
    }
    onChange([...images, { ...uploaded, isMain: images.length === 0 }]);
  }

  function setMain(index: number) {
    onChange(images.map((image, current) => ({ ...image, isMain: current === index })));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const updated = [...images];
    const [item] = updated.splice(index, 1);
    updated.splice(target, 0, item);
    onChange(updated);
  }

  function remove(index: number) {
    const updated = images.filter((_, current) => current !== index);
    if (updated.length > 0 && !updated.some((image) => image.isMain)) {
      updated[0] = { ...updated[0], isMain: true };
    }
    onChange(updated);
  }

  return (
    <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-ink">Imagens</h2>
          <p className="mt-1 text-xs text-muted">
            A primeira imagem marcada como principal aparece nos cards e na vitrine. Até 8 imagens.
          </p>
        </div>
        <ImageUploadButton onUploaded={handleUploaded} />
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/60" />
          <Input
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addUrl();
              }
            }}
            placeholder="Cole a URL de uma imagem"
            aria-label="URL da imagem"
            className="pl-10"
          />
        </div>
        <Button type="button" variant="secondary" onClick={addUrl} disabled={images.length >= 8}>
          <Plus className="h-4 w-4" /> Adicionar URL
        </Button>
      </div>

      {images.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-6 py-10 text-center">
          <ImageIcon className="h-8 w-8 text-brand-400" />
          <p className="mt-2 text-sm font-semibold text-ink">Nenhuma imagem adicionada</p>
          <p className="mt-1 text-xs text-muted">
            Envie uma imagem do dispositivo para armazenar no banco ou cole uma URL publica.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-brand-100 bg-brand-50"
            >
              <img src={image.url} alt="" className="aspect-[3/4] w-full object-cover" />
              {image.isMain ? (
                <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                  Principal
                </span>
              ) : null}
              <span className="absolute right-2 top-2 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-muted">
                {index + 1}
              </span>
              <div className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-0.5 rounded-full bg-white/95 p-1 shadow">
                <button
                  type="button"
                  onClick={() => setMain(index)}
                  className={cn(
                    'grid h-7 w-7 place-items-center rounded-full transition hover:bg-brand-50',
                    image.isMain ? 'text-brand-600' : 'text-muted hover:text-ink',
                  )}
                  aria-label="Definir como imagem principal"
                  title="Imagem principal"
                >
                  <Star className={cn('h-3.5 w-3.5', image.isMain && 'fill-brand-600')} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-brand-50 hover:text-ink disabled:opacity-30"
                  aria-label="Mover imagem para a esquerda"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === images.length - 1}
                  className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-brand-50 hover:text-ink disabled:opacity-30"
                  aria-label="Mover imagem para a direita"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remover imagem"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
