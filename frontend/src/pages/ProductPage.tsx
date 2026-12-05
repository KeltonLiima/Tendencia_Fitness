import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ProductGrid } from '@/components/products/ProductGrid';
import { VariantSelector } from '@/components/products/VariantSelector';
import { SectionHeading } from '@/components/home/SectionHeading';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/contexts/ToastContext';
import { useProductSelection } from '@/hooks/useProductSelection';
import { useDocumentTitle } from '@/hooks/useUi';
import { getApiErrorMessage } from '@/lib/api';
import { buildWhatsAppUrl } from '@/lib/format';
import * as catalogService from '@/services/catalog.service';
import type { Product } from '@/types';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const selection = useProductSelection(product);

  useDocumentTitle(product?.name ?? 'Produto');

  useEffect(() => {
    if (!slug) {
      setError('Produto inválido.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    setProduct(null);

    catalogService
      .getProduct(slug)
      .then((result) => {
        if (active) setProduct(result);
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
  }, [slug, reloadKey]);

  useEffect(() => {
    if (!product) {
      setRelated([]);
      return;
    }

    let active = true;
    catalogService
      .listProducts({ category: product.category.slug, limit: 8 })
      .then((result) => {
        if (!active) return;
        setRelated(result.items.filter((item) => item.id !== product.id).slice(0, 4));
      })
      .catch(() => {
        if (active) setRelated([]);
      });

    return () => {
      active = false;
    };
  }, [product?.id, product?.category.slug]);

  function handleAdd(goToCart = false) {
    if (!product) return;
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
    showToast(`${product.name} foi adicionado ao carrinho.`);

    if (goToCart) {
      navigate('/carrinho');
    }
  }

  if (loading) {
    return <PageLoader label="Carregando produto..." />;
  }

  if (!product || error) {
    return (
      <div className="container-page section-space">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={ShoppingBag}
            title="Produto não encontrado"
            description={error || 'Esta peça pode ter saído do catálogo. Confira as novidades da loja.'}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={() => setReloadKey((current) => current + 1)}>
                  Tentar novamente
                </Button>
                <Link to="/produtos" className={buttonStyles('primary', 'md')}>
                  Ver catálogo
                </Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Tenho dúvidas sobre o produto ${product.name}. Podem me ajudar com tamanho e disponibilidade?`,
  );

  return (
    <div className="container-page py-8 md:py-12">
      <nav className="mb-6 flex items-center gap-2 overflow-hidden text-[11px] font-medium text-muted" aria-label="Você está aqui">
        <Link to="/" className="shrink-0 transition hover:text-ink">
          Início
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/produtos?categoria=${product.category.slug}`}
          className="shrink-0 transition hover:text-ink"
        >
          {product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-brand-600">
            {product.category.name}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Price
              price={product.price}
              originalPrice={product.originalPrice}
              discountPercent={product.discountPercent}
              size="lg"
            />
          </div>

          {!product.inStock ? <p className="mt-2 text-xs text-muted">Produto temporariamente sem estoque</p> : null}

          <div className="mt-7">
            <VariantSelector product={product} {...selection} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div>
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-muted">
                Quantidade
              </span>
              <QuantityStepper
                value={selection.quantity}
                onChange={selection.setQuantity}
                max={Math.max(1, selection.maxQuantity)}
                className={selection.maxQuantity <= 0 ? 'pointer-events-none opacity-50' : ''}
              />
            </div>
            <Button
              onClick={() => handleAdd(false)}
              disabled={!selection.canAdd}
              size="lg"
              className="mt-5 flex-1 sm:min-w-48"
            >
              <ShoppingBag className="h-4 w-4" />
              Adicionar ao carrinho
            </Button>
          </div>

          <Button
            variant="outline"
            size="lg"
            onClick={() => handleAdd(true)}
            disabled={!selection.canAdd}
            className="mt-3 w-full"
          >
            Comprar agora
          </Button>

          {!product.inStock ? (
            <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
              Esta peça está sem estoque no momento. Fale com a loja para saber sobre reposição.
            </p>
          ) : null}

          <div className="mt-6 space-y-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
            <div className="flex items-start gap-3 text-xs text-muted">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <p>
                <span className="font-semibold text-ink">Entrega combinada.</span> O frete e o prazo
                são definidos no atendimento pelo WhatsApp.
              </p>
            </div>
            <div className="flex items-start gap-3 text-xs text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <p>
                <span className="font-semibold text-ink">Pedido registrado.</span> Acompanhe o status
                da compra em “Meus pedidos”.
              </p>
            </div>
            <div className="flex items-start gap-3 text-xs text-muted">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <p>
                <span className="font-semibold text-ink">Dúvidas de tamanho?</span> Fale com a equipe
                antes de finalizar.
              </p>
            </div>
          </div>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              <WhatsAppIcon className="h-4 w-4" /> Tirar dúvida no WhatsApp
            </a>
          ) : null}

          <div className="mt-8 border-t border-brand-100 pt-6">
            <h2 className="font-display text-xl text-ink">Sobre a peça</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
              {product.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="font-bold uppercase tracking-wider text-muted">Categoria</dt>
                <dd className="mt-1 font-medium text-ink">{product.category.name}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-wider text-muted">Tamanhos</dt>
                <dd className="mt-1 font-medium text-ink">{product.sizes.join(' · ')}</dd>
              </div>
              <div className="col-span-2">
                <dt className="font-bold uppercase tracking-wider text-muted">Cores disponíveis</dt>
                <dd className="mt-1 font-medium text-ink">{product.colors.join(' · ')}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-brand-100 pt-12 md:mt-20">
          <SectionHeading
            eyebrow="Combina com você"
            title="Você também pode gostar"
            linkTo={`/produtos?categoria=${product.category.slug}`}
            linkLabel={`Ver todos de ${product.category.name}`}
          />
          <ProductGrid products={related} />
        </section>
      ) : null}

      <div className="mt-12">
        <Link
          to={`/produtos?categoria=${product.category.slug}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para {product.category.name}
        </Link>
      </div>
    </div>
  );
}
