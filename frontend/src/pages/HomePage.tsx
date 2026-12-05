import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { PromoBanners } from '@/components/home/PromoBanners';
import { SectionHeading } from '@/components/home/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentTitle } from '@/hooks/useUi';
import { buildWhatsAppUrl } from '@/lib/format';
import { getApiErrorMessage } from '@/lib/api';
import * as catalogService from '@/services/catalog.service';
import type { Category, Product } from '@/types';

interface HomeData {
  categories: Category[];
  bestSellers: Product[];
  newArrivals: Product[];
}

const benefits = [
  {
    icon: Truck,
    title: 'Envio combinado',
    text: 'Frete e prazo definidos no atendimento pelo WhatsApp.',
  },
  {
    icon: ShieldCheck,
    title: 'Pedido acompanhado',
    text: 'Seu pedido fica registrado e você acompanha o status na conta.',
  },
  {
    icon: MessageCircle,
    title: 'Atendimento próximo',
    text: 'Tire dúvidas de tamanho e modelagem direto com a loja.',
  },
  {
    icon: Sparkles,
    title: 'Curadoria fitness',
    text: 'Peças escolhidas para unir conforto, caimento e estilo.',
  },
];

function CategorySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="skeleton aspect-[4/5] rounded-2xl" />
      ))}
    </div>
  );
}

export function HomePage() {
  useDocumentTitle();
  const { settings } = useSettings();
  const [data, setData] = useState<HomeData>({
    categories: [],
    bestSellers: [],
    newArrivals: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [categories, bestSellers, newArrivals] = await Promise.all([
        catalogService.listCategories(),
        catalogService.listProducts({ sort: 'best_sellers', limit: 4 }),
        catalogService.listProducts({ sort: 'newest', limit: 8 }),
      ]);
      setData({
        categories,
        bestSellers: bestSellers.items,
        newArrivals: newArrivals.items,
      });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Olá! Vim pelo site da ${settings.storeName} e gostaria de ajuda para escolher uma peça.`,
  );

  return (
    <>
      <HeroCarousel />

      <section className="border-b border-brand-100 bg-white">
        <div className="container-page grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <benefit.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">{benefit.title}</p>
                <p className="mt-0.5 hidden text-[11px] leading-relaxed text-muted sm:block">
                  {benefit.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {error ? (
        <div className="container-page pt-6">
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700 sm:flex-row sm:items-center">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="shrink-0 font-semibold underline underline-offset-4"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      ) : null}

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="Categorias"
          title="Encontre o seu look"
          description="Do top que sustenta ao macacão que acompanha o movimento: escolha por onde começar."
          linkTo="/produtos"
          linkLabel="Ver catálogo completo"
        />
        {loading ? (
          <CategorySkeleton />
        ) : (
          <CategoryGrid categories={data.categories} />
        )}
      </section>

      {loading || data.bestSellers.length > 0 ? (
        <section className="bg-cream">
          <div className="container-page section-space">
            <SectionHeading
              eyebrow="Ranking real"
              title="Mais vendidos"
              description="Os favoritos das clientes, ordenados pelas vendas confirmadas na loja."
              linkTo="/produtos?ordenar=mais-vendidos"
              linkLabel="Ver ranking"
            />
            <ProductGrid
              products={data.bestSellers}
              loading={loading}
              skeletonCount={4}
              className="lg:grid-cols-4"
            />
          </div>
        </section>
      ) : null}

      <section className="container-page section-space">
        <PromoBanners />
      </section>

      <section className="container-page pb-4 md:pb-8">
        <SectionHeading
          eyebrow="Chegou agora"
          title="Novidades para o seu treino"
          description="Lançamentos e peças recém-chegadas para renovar a rotina com conforto e personalidade."
          linkTo="/produtos?ordenar=novidades"
          linkLabel="Ver novidades"
        />
        {!loading && data.newArrivals.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Novo catálogo a caminho"
            description="Estamos preparando as próximas peças. Enquanto isso, fale com a loja pelo WhatsApp para conhecer o que está disponível."
            action={
              whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'md')}>
                  <WhatsAppIcon className="h-4 w-4" /> Falar com a loja
                </a>
              ) : (
                <Link to="/produtos" className={buttonStyles('outline', 'md')}>
                  Ver produtos
                </Link>
              )
            }
          />
        ) : (
          <ProductGrid products={data.newArrivals} loading={loading} skeletonCount={8} />
        )}
      </section>

      <section className="container-page pb-16 md:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 px-6 py-12 text-white sm:px-12">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-20 h-56 w-56 rounded-full bg-white/5"
            aria-hidden="true"
          />
          <div className="relative max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-brand-200">
              Atendimento personalizado
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Ficou na dúvida entre dois tamanhos?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
              A equipe da {settings.storeName} ajuda você a escolher a modelagem ideal, confirma
              disponibilidade e combina pagamento e entrega pelo WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className={buttonStyles('whatsapp', 'lg')}>
                  <WhatsAppIcon className="h-5 w-5" /> Conversar no WhatsApp
                </a>
              ) : null}
              <Link
                to="/produtos"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explorar a coleção <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
