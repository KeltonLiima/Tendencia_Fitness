import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/Feedback';
import { Field, Input, Textarea } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/admin/PageHeader';
import { ImageUploadButton } from '@/components/admin/ImageUploadButton';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { categorySchema, type CategoryFormValues } from '@/lib/validation';
import * as adminService from '@/services/admin.service';
import type { Category } from '@/types';

const DEFAULT_VALUES: CategoryFormValues = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  active: true,
};

export function CategoriesPage() {
  useDocumentTitle('Categorias');
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: DEFAULT_VALUES,
  });

  const imageUrl = watch('imageUrl') ?? '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminService
      .listAdminCategories()
      .then((result) => {
        if (active) setCategories(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(DEFAULT_VALUES);
    setModalOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setFormError('');
    reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      imageUrl: category.imageUrl ?? '',
      active: category.active,
    });
    setModalOpen(true);
  }

  async function onSubmit(values: CategoryFormValues) {
    setFormError('');
    setSaving(true);
    try {
      const payload: adminService.CategoryPayload = {
        name: values.name.trim(),
        slug: values.slug?.trim() || undefined,
        description: values.description?.trim() || undefined,
        imageUrl: values.imageUrl?.trim() || undefined,
        active: values.active,
      };

      if (editing) {
        await adminService.updateCategory(editing.id, payload);
        showToast('Categoria atualizada com sucesso.');
      } else {
        await adminService.createCategory(payload);
        showToast('Categoria criada com sucesso.');
      }
      setModalOpen(false);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteCategory(deleteTarget.id);
      showToast('Categoria excluída com sucesso.');
      setDeleteTarget(null);
      setReloadKey((current) => current + 1);
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Categorias"
        description="Organize o catálogo por tipo de peça. Categorias inativas não aparecem na loja."
        eyebrow="Catálogo"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nova categoria
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={Tags}
          title="Não foi possível carregar as categorias"
          description={error}
          action={<Button onClick={() => setReloadKey((current) => current + 1)}>Tentar novamente</Button>}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria cadastrada"
          description="Crie categorias como Camisetas, Calças, Leggings, T-shirts e Macacões para organizar a vitrine."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Criar primeira categoria
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category.id}
              className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm"
            >
              <div className="relative aspect-[16/10] bg-brand-50">
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt={category.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center bg-gradient-to-br from-brand-200 to-brand-500 font-display text-4xl text-white/80">
                    {category.name.charAt(0)}
                  </div>
                )}
                <span
                  className={
                    category.active
                      ? 'absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-emerald-700 shadow-sm'
                      : 'absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-muted shadow-sm'
                  }
                >
                  {category.active ? 'Ativa' : 'Inativa'}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-xl text-ink">{category.name}</h2>
                    <p className="mt-0.5 text-[11px] text-muted">/{category.slug}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700">
                    {category.productCount} produto(s)
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-relaxed text-muted">
                  {category.description || 'Sem descrição cadastrada.'}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-brand-50 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-900"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(category)}
                    disabled={category.productCount > 0}
                    title={
                      category.productCount > 0
                        ? 'Mova ou exclua os produtos antes de remover a categoria.'
                        : 'Excluir categoria'
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Excluir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        title={editing ? 'Editar categoria' : 'Nova categoria'}
        description="A imagem é opcional. Se não houver imagem, a vitrine exibe a inicial do nome."
        size="md"
      >
        {formError ? (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome" htmlFor="category-name" error={errors.name?.message} required>
              <Input id="category-name" placeholder="Ex.: Leggings" {...register('name')} />
            </Field>
            <Field
              label="Slug"
              htmlFor="category-slug"
              error={errors.slug?.message}
              hint="Opcional. Gerado automaticamente se ficar em branco."
            >
              <Input id="category-slug" placeholder="leggings" {...register('slug')} />
            </Field>
          </div>

          <Field label="Descrição" htmlFor="category-description" error={errors.description?.message}>
            <Textarea
              id="category-description"
              rows={3}
              placeholder="Descreva o tipo de peça dessa categoria."
              {...register('description')}
            />
          </Field>

          <Field label="Imagem" htmlFor="category-image" error={errors.imageUrl?.message}>
            <div className="space-y-2">
              <Input
                id="category-image"
                placeholder="https://... ou /images/..."
                {...register('imageUrl')}
              />
              <div className="flex items-center gap-2">
                <ImageUploadButton
                  label="Enviar imagem"
                  onUploaded={(image) =>
                    setValue('imageUrl', image.url, { shouldValidate: true, shouldDirty: true })
                  }
                />
                {imageUrl ? (
                  <div className="h-12 w-16 overflow-hidden rounded-lg border border-brand-100 bg-brand-50">
                    <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                  </div>
                ) : null}
              </div>
            </div>
          </Field>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand-100 p-3">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" {...register('active')} />
            <span>
              <span className="block text-sm font-semibold text-ink">Categoria ativa</span>
              <span className="mt-0.5 block text-[11px] text-muted">
                Categorias inativas e seus produtos não aparecem na loja.
              </span>
            </span>
          </label>

          <div className="flex justify-end gap-2 border-t border-brand-50 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={saving || isSubmitting}>
              {editing ? 'Salvar alterações' : 'Criar categoria'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir categoria?"
        description={
          <>
            A categoria <strong className="font-semibold text-ink">{deleteTarget?.name}</strong> será
            removida. Só é possível excluir categorias sem produtos vinculados.
          </>
        }
        confirmLabel="Excluir categoria"
        danger
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
