import { Image as ImageIcon, Megaphone, Trash2 } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Field, Input, Textarea } from '@/components/ui/Form';
import { ImageUploadButton } from '@/components/admin/ImageUploadButton';
import type { SettingsFormValues } from '@/lib/validation';

interface BannerEditorCardProps {
  path: 'heroSlides' | 'promoBanners';
  index: number;
  imageUrl: string;
  showActive?: boolean;
  canRemove?: boolean;
  onRemove: () => void;
}

export function BannerEditorCard({
  path,
  index,
  imageUrl,
  showActive = false,
  canRemove = true,
  onRemove,
}: BannerEditorCardProps) {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<SettingsFormValues>();

  const fieldErrors =
    path === 'heroSlides' ? errors.heroSlides?.[index] : errors.promoBanners?.[index];
  const isHero = path === 'heroSlides';
  const label = isHero ? `Slide ${index + 1}` : `Banner ${index + 1}`;

  return (
    <article className="rounded-2xl border border-brand-100 bg-brand-50/30 p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
            {isHero ? <ImageIcon className="h-5 w-5" /> : <Megaphone className="h-5 w-5" />}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">{label}</h3>
            <p className="text-[11px] text-muted">
              {isHero ? 'Imagem de destaque do carrossel da home.' : 'Card promocional da home.'}
            </p>
          </div>
        </div>
        {canRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remover
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-4">
          <Field
            label="Imagem"
            htmlFor={`${path}-${index}-image`}
            error={fieldErrors?.imageUrl?.message}
            required
          >
            <div className="space-y-2">
              <Input
                id={`${path}-${index}-image`}
                placeholder="https://... ou /images/..."
                invalid={Boolean(fieldErrors?.imageUrl)}
                {...register(`${path}.${index}.imageUrl`)}
              />
              <ImageUploadButton
                label="Enviar imagem"
                onUploaded={(image) =>
                  setValue(`${path}.${index}.imageUrl`, image.url, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título" htmlFor={`${path}-${index}-title`} error={fieldErrors?.title?.message} required>
              <Input
                id={`${path}-${index}-title`}
                placeholder={isHero ? 'Seu treino, seu estilo.' : 'Essenciais de treino'}
                invalid={Boolean(fieldErrors?.title)}
                {...register(`${path}.${index}.title`)}
              />
            </Field>
            <Field
              label="Texto do botão"
              htmlFor={`${path}-${index}-cta-label`}
              error={fieldErrors?.ctaLabel?.message}
            >
              <Input
                id={`${path}-${index}-cta-label`}
                placeholder="Ver coleção"
                invalid={Boolean(fieldErrors?.ctaLabel)}
                {...register(`${path}.${index}.ctaLabel`)}
              />
            </Field>
          </div>

          <Field
            label="Subtítulo"
            htmlFor={`${path}-${index}-subtitle`}
            error={fieldErrors?.subtitle?.message}
          >
            <Textarea
              id={`${path}-${index}-subtitle`}
              rows={2}
              placeholder="Uma frase curta para complementar o destaque."
              invalid={Boolean(fieldErrors?.subtitle)}
              {...register(`${path}.${index}.subtitle`)}
            />
          </Field>

          <Field
            label="Link do botão"
            htmlFor={`${path}-${index}-cta-href`}
            error={fieldErrors?.ctaHref?.message}
            hint="Use um caminho interno como /produtos ou uma URL completa."
          >
            <Input
              id={`${path}-${index}-cta-href`}
              placeholder="/produtos?categoria=leggings"
              invalid={Boolean(fieldErrors?.ctaHref)}
              {...register(`${path}.${index}.ctaHref`)}
            />
          </Field>

          {showActive ? (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand-100 bg-white p-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-brand-600"
                {...register(`${path}.${index}.active`)}
              />
              <span>
                <span className="block text-sm font-semibold text-ink">Banner ativo</span>
                <span className="mt-0.5 block text-[11px] text-muted">
                  Banners inativos não aparecem na home.
                </span>
              </span>
            </label>
          ) : null}
        </div>

        <div className="order-first lg:order-none">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted">Prévia</p>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-brand-100 bg-white">
            {imageUrl ? (
              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center bg-gradient-to-br from-brand-100 to-brand-200 px-3 text-center text-[11px] font-medium text-brand-700">
                Envie uma imagem para visualizar
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
