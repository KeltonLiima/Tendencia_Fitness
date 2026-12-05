export interface BannerSettings {
  imageUrl: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  active?: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsapp: string;
  email: string;
  instagram: string;
  address: string;
  logoUrl: string;
  heroSlides: BannerSettings[];
  promoBanners: BannerSettings[];
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Tendência Fitness',
  tagline: 'Moda fitness feminina para treinar com conforto, estilo e confiança.',
  whatsapp: '',
  email: '',
  instagram: '',
  address: '',
  logoUrl: '',
  heroSlides: [
    {
      imageUrl: '/images/hero/hero-1.jpg',
      title: 'Seu treino, seu estilo.',
      subtitle: 'Peças que acompanham cada movimento com conforto e sofisticação.',
      ctaLabel: 'Ver coleção',
      ctaHref: '/produtos',
    },
    {
      imageUrl: '/images/hero/hero-2.jpg',
      title: 'Conforto que veste confiança.',
      subtitle: 'Leggings, tops e macacões desenvolvidos para o seu ritmo.',
      ctaLabel: 'Novidades',
      ctaHref: '/produtos',
    },
  ],
  promoBanners: [
    {
      imageUrl: '/images/products/p1.jpg',
      title: 'Essenciais de treino',
      subtitle: 'Peças-chave para compor looks funcionais e cheios de personalidade.',
      ctaLabel: 'Comprar leggings',
      ctaHref: '/produtos?categoria=leggings',
      active: true,
    },
    {
      imageUrl: '/images/products/p4.jpg',
      title: 'Conforto em cada detalhe',
      subtitle: 'Macacões e conjuntos para treinar com liberdade.',
      ctaLabel: 'Ver macacões',
      ctaHref: '/produtos?categoria=macacoes',
      active: true,
    },
  ],
};
