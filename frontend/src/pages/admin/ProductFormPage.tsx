import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ExternalLink, Save, ShoppingBag } from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';
import { PageHeader } from '@/components/admin/PageHeader';
import { ProductImagesEditor } from '@/components/admin/ProductImagesEditor';
import { ProductVariantsEditor } from '@/components/admin/ProductVariantsEditor';
import { useToast } from '@/contexts/ToastContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import * as adminService from '@/services/admin.service';
import type { Category, Product } from '@/types';
import type { ProductFormImage, ProductFormVariant } from '@/components/admin/productForm.types';

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  originalPrice: string;
  promoPrice: string;
  active: boolean;
  featured: boolean;
  images: ProductFormImage[];
  variants: ProductFormVariant[];
}

function createEmptyForm(categoryId = ''): ProductFormState {
  return {
    name: '',
    slug: '',
    description: '',
    categoryId,
    originalPrice: '',
    promoPrice: '',
    active: true,
    featured: false,
    images: [],
    variants: [{ size: '', color: '', stock: '0' }],
  };
}

function mapProduct(product: Product): ProductFormState {
  const hasMain = product.images.some((image) => image.isMain);
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryId: product.category.id,
    originalPrice: String(product.originalPrice),
    promoPrice: product.promoPrice !== null ? String(product.promoPrice) : '',
    active: product.active,
    featured: product.featured,
    images: product.images.map((image, index) => ({
      url: image.url,
      publicId: image.publicId ?? null,
      isMain: image.isMain || (!hasMain && index === 0),
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      size: variant.size,
      color: variant.color,
      stock: String(variant.stock),
    })),
  };
}

const IMAGE_URL_PATTERN = /^(https?:\/\/|\/).+/i;

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  useDocumentTitle(isEditing ? 'Editar produto' : 'Novo produto');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState<ProductFormState>(() => createEmptyForm());
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [issues, setIssues] = useState<string[]>([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    Promise.all([
      adminService.listAdminCategories(),
      id ? adminService.getAdminProduct(id) : Promise.resolve(null),
    ])
      .then(([categoryList, product]) => {
        if (!active) return;
        setCategories(categoryList);
        if (product) {
          setForm(mapProduct(product));
        } else {
          setForm(createEmptyForm(categoryList[0]?.id ?? ''));
        }
      })
      .catch((requestError: unknown) => {
        if (active) setLoadError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  function setField<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate(): string[] {
    const found: string[] = [];

    if (form.name.trim().length < 2) {
      found.push('Informe o nome do produto com pelo menos 2 caracteres.');
    }
    if (form.description.trim().length < 10) {
      found.push('A descrição deve ter pelo menos 10 caracteres.');
    }
    if (!form.categoryId) {
      found.push('Selecione uma categoria.');
    }
    if (form.slug.trim() && !/^[a-z0-9-]+$/.test(form.slug.trim())) {
      found.push('O slug deve conter apenas letras minúsculas, números e hífens.');
    }

    const originalPrice = Number(form.originalPrice);
    if (!Number.isFinite(originalPrice) || originalPrice <= 0) {
      found.push('Informe um preço original maior que zero.');
    }

    if (form.promoPrice.trim()) {
      const promoPrice = Number(form.promoPrice);
      if (!Number.isFinite(promoPrice) || promoPrice <= 0) {
        found.push('Informe um preço promocional válido ou deixe o campo em branco.');
      } else if (Number.isFinite(originalPrice) && promoPrice >= originalPrice) {
        found.push('O preço promocional deve ser menor que o preço original.');
      }
    }

    if (form.images.length === 0) {
      found.push('Adicione pelo menos uma imagem.');
    }
    if (form.images.length > 8) {
      found.push('Adicione no máximo 8 imagens.');
    }
    if (form.images.some((image) => !IMAGE_URL_PATTERN.test(image.url))) {
      found.push('Todas as imagens devem ter uma URL válida.');
    }

    if (form.variants.length === 0) {
      found.push('Adicione pelo menos uma variação de tamanho e cor.');
    }

    const seen = new Set<string>();
    form.variants.forEach((variant, index) => {
      const size = variant.size.trim();
      const color = variant.color.trim();
      const stock = Number(variant.stock);

      if (!size) found.push(`Variação ${index + 1}: informe o tamanho.`);
      if (!color) found.push(`Variação ${index + 1}: informe a cor.`);
      if (!Number.isInteger(stock) || stock < 0) {
        found.push(`Variação ${index + 1}: o estoque deve ser um número inteiro maior ou igual a zero.`);
      }

      if (size && color) {
        const key = `${size.toLowerCase()}::${color.toLowerCase()}`;
        if (seen.has(key)) {
          found.push(`A variação "${size} / ${color}" está duplicada.`);
        }
        seen.add(key);
      }
    });

    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setIssues(found);

    if (found.length > 0) {
      showToast(found[0], 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    try {
      const mainIndex = Math.max(
        0,
        form.images.findIndex((image) => image.isMain),
      );

      const payload: adminService.ProductPayload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        description: form.description.trim(),
        categoryId: form.categoryId,
        originalPrice: Number(form.originalPrice),
        promoPrice: form.promoPrice.trim() ? Number(form.promoPrice) : null,
        active: form.active,
        featured: form.featured,
        images: form.images.map((image, index) => ({
          url: image.url.trim(),
          publicId: image.publicId ?? undefined,
          alt: form.name.trim(),
          isMain: index === mainIndex,
        })),
        variants: form.variants.map((variant) => ({
          id: variant.id,
          size: variant.size.trim(),
          color: variant.color.trim(),
          stock: Number(variant.stock),
        })),
      };

      if (id) {
        await adminService.updateProduct(id, payload);
        showToast('Produto atualizado com sucesso.');
      } else {
        await adminService.createProduct(payload);
        showToast('Produto cadastrado com sucesso.');
      }
      navigate('/admin/produtos');
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <PageLoader label={isEditing ? 'Carregando produto...' : 'Preparando formulário...'} />;
  }

  if (loadError) {
    return (
      <div>
        <PageHeader
          title={isEditing ? 'Editar produto' : 'Novo produto'}
          backTo="/admin/produtos"
          backLabel="Produtos"
        />
        <EmptyState
          icon={ShoppingBag}
          title="Não foi possível carregar o produto"
          description={loadError}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => setReloadKey((current) => current + 1)}>
                Tentar novamente
              </Button>
              <Link to="/admin/produtos" className={buttonStyles('primary', 'md')}>
                Voltar para produtos
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const originalPrice = Number(form.originalPrice);
  const promoPrice = Number(form.promoPrice);
  const discount =
    Number.isFinite(originalPrice) &&
    Number.isFinite(promoPrice) &&
    promoPrice > 0 &&
    promoPrice < originalPrice
      ? Math.round((1 - promoPrice / originalPrice) * 100)
      : 0;
  const totalStock = form.variants.reduce((sum, variant) => {
    const stock = Number(variant.stock);
    return sum + (Number.isFinite(stock) && stock > 0 ? stock : 0);
  }, 0);
  const previewImage =
    form.images.find((image) => image.isMain)?.url ?? form.images[0]?.url ?? null;
  const previewPrice = promoPrice > 0 ? promoPrice : originalPrice;

  return (
    <div>
      <PageHeader
        title={isEditing ? 'Editar produto' : 'Novo produto'}
        description={
          isEditing
            ? 'Atualize informações, imagens, preços e estoque por variação.'
            : 'Cadastre uma nova peça com imagens, preços e variações de estoque.'
        }
        eyebrow="Catálogo"
        backTo="/admin/produtos"
        backLabel="Produtos"
        actions={
          <>
            {isEditing && form.slug ? (
              <Link
                to={`/produto/${form.slug}`}
                target="_blank"
                className={buttonStyles('outline', 'md')}
              >
                <ExternalLink className="h-4 w-4" /> Ver na loja
              </Link>
            ) : null}
            <Button type="submit" form="product-form" loading={saving}>
              <Save className="h-4 w-4" /> Salvar produto
            </Button>
          </>
        }
      />

      {categories.length === 0 ? (
        <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            Nenhuma categoria cadastrada. Crie uma categoria antes de salvar o produto.
          </p>
          <Link to="/admin/categorias" className="text-xs font-bold underline underline-offset-4">
            Gerenciar categorias
          </Link>
        </div>
      ) : null}

      {issues.length > 0 ? (
        <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" /> Revise os campos abaixo:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form
        id="product-form"
        onSubmit={handleSubmit}
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]"
        noValidate
      >
        <div className="space-y-6">
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-xl text-ink">Informações básicas</h2>
            <p className="mt-1 text-xs text-muted">
              Esses dados aparecem na vitrine, na busca e nos detalhes do produto.
            </p>

            <div className="mt-5 space-y-4">
              <Field label="Nome do produto" htmlFor="name" required>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) => setField('name', event.target.value)}
                  placeholder="Ex.: Legging Modeladora Aurora"
                  maxLength={120}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Slug"
                  htmlFor="slug"
                  hint="Deixe em branco para gerar automaticamente. Use apenas letras minúsculas, números e hífens."
                >
                  <Input
                    id="slug"
                    value={form.slug}
                    onChange={(event) => setField('slug', event.target.value)}
                    placeholder="legging-modeladora-aurora"
                    maxLength={90}
                  />
                </Field>

                <Field label="Categoria" htmlFor="categoryId" required>
                  <Select
                    id="categoryId"
                    value={form.categoryId}
                    onChange={(event) => setField('categoryId', event.target.value)}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                        {category.active ? '' : ' (inativa)'}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field
                label="Descrição"
                htmlFor="description"
                hint="Descreva tecido, modelagem, caimento e diferenciais da peça."
                required
              >
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(event) => setField('description', event.target.value)}
                  placeholder="Conte os detalhes que fazem essa peça especial..."
                  rows={6}
                  maxLength={5000}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-xl text-ink">Preços</h2>
            <p className="mt-1 text-xs text-muted">
              O preço promocional é opcional e deve ser menor que o preço original.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Preço original (R$)" htmlFor="originalPrice" required>
                <Input
                  id="originalPrice"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={form.originalPrice}
                  onChange={(event) => setField('originalPrice', event.target.value)}
                  placeholder="179.90"
                />
              </Field>
              <Field
                label="Preço promocional (R$)"
                htmlFor="promoPrice"
                hint={discount > 0 ? `Desconto de ${discount}% aplicado.` : 'Deixe em branco para não aplicar promoção.'}
              >
                <Input
                  id="promoPrice"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={form.promoPrice}
                  onChange={(event) => setField('promoPrice', event.target.value)}
                  placeholder="149.90"
                />
              </Field>
            </div>
          </section>

          <ProductImagesEditor images={form.images} onChange={(images) => setField('images', images)} />
          <ProductVariantsEditor
            variants={form.variants}
            onChange={(variants) => setField('variants', variants)}
          />
        </div>

        <aside className="space-y-5 xl:sticky xl:top-6">
          <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg text-ink">Publicação</h2>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-brand-100 p-3 transition hover:border-brand-300">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(event) => setField('active', event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand-600"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">Ativo na loja</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                  Produtos inativos não aparecem no catálogo público.
                </span>
              </span>
            </label>

            <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-xl border border-brand-100 p-3 transition hover:border-brand-300">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setField('featured', event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand-600"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">Destaque na vitrine</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                  Marque para priorizar a peça em seleções especiais.
                </span>
              </span>
            </label>

            <dl className="mt-4 space-y-2 border-t border-brand-50 pt-4 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Imagens</dt>
                <dd className="font-semibold text-ink">{form.images.length} / 8</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Variações</dt>
                <dd className="font-semibold text-ink">{form.variants.length}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Estoque total</dt>
                <dd className="font-semibold text-ink">{totalStock} un.</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
              Prévia do card
            </p>
            <div className="mt-3 overflow-hidden rounded-xl bg-brand-50">
              {previewImage ? (
                <img src={previewImage} alt="" className="aspect-[3/4] w-full object-cover" />
              ) : (
                <div className="grid aspect-[3/4] place-items-center text-brand-300">
                  <ShoppingBag className="h-8 w-8" />
                </div>
              )}
            </div>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">
              {categories.find((category) => category.id === form.categoryId)?.name ?? 'Categoria'}
            </p>
            <p className="mt-1 line-clamp-1 text-sm font-semibold text-ink">
              {form.name.trim() || 'Nome do produto'}
            </p>
            <p className="mt-1 text-base font-bold text-ink">
              {Number.isFinite(previewPrice) && previewPrice > 0 ? formatCurrency(previewPrice) : 'R$ 0,00'}
              {discount > 0 ? (
                <span className="ml-2 text-xs font-medium text-muted line-through">
                  {formatCurrency(originalPrice)}
                </span>
              ) : null}
            </p>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
            <Button type="submit" form="product-form" loading={saving} className="w-full">
              <Save className="h-4 w-4" /> {isEditing ? 'Salvar alterações' : 'Cadastrar produto'}
            </Button>
            <Link
              to="/admin/produtos"
              className="mt-2 flex h-10 items-center justify-center rounded-full text-xs font-semibold text-muted transition hover:bg-brand-50 hover:text-ink"
            >
              Cancelar
            </Link>
          </section>
        </aside>
      </form>
    </div>
  );
}
