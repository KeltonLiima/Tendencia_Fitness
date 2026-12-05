import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { DEFAULT_SETTINGS, StoreSettings } from '../src/settings/settings.defaults';

const prisma = new PrismaClient();

const categories = [
  {
    name: 'Camisetas',
    slug: 'camisetas',
    description: 'Camisetas e tops para treinar com conforto e estilo.',
    imageUrl: '/images/products/p2.jpg',
  },
  {
    name: 'Calças',
    slug: 'calcas',
    description: 'Calças e joggers com modelagem funcional para o dia a dia.',
    imageUrl: '/images/products/p6.jpg',
  },
  {
    name: 'Leggings',
    slug: 'leggings',
    description: 'Leggings de alta performance que acompanham cada movimento.',
    imageUrl: '/images/products/p1.jpg',
  },
  {
    name: 'T-shirts',
    slug: 't-shirts',
    description: 'T-shirts leves e versáteis para compor looks fitness.',
    imageUrl: '/images/products/p10.jpg',
  },
  {
    name: 'Macacões',
    slug: 'macacoes',
    description: 'Macacões elegantes e confortáveis para treinos e momentos livres.',
    imageUrl: '/images/products/p4.jpg',
  },
];

interface DemoProduct {
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  originalPrice: number;
  promoPrice?: number;
  featured?: boolean;
  images: string[];
  variants: Array<{ size: string; color: string; stock: number }>;
  daysAgo: number;
}

const demoProducts: DemoProduct[] = [
  {
    name: 'Legging Modeladora Aurora',
    slug: 'legging-modeladora-aurora',
    description:
      'Legging de cintura alta com tecido de alta compressão e toque macio. Modelagem que valoriza as curvas e acompanha o corpo em cada movimento, com proteção contra transparência e secagem rápida.',
    categorySlug: 'leggings',
    originalPrice: 179.9,
    promoPrice: 149.9,
    featured: true,
    images: ['/images/products/p1.jpg', '/images/products/p9.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 8 },
      { size: 'M', color: 'Preto', stock: 12 },
      { size: 'G', color: 'Preto', stock: 6 },
      { size: 'GG', color: 'Preto', stock: 4 },
      { size: 'P', color: 'Lilás', stock: 5 },
      { size: 'M', color: 'Lilás', stock: 7 },
      { size: 'G', color: 'Lilás', stock: 3 },
      { size: 'M', color: 'Vinho', stock: 4 },
    ],
    daysAgo: 1,
  },
  {
    name: 'Top Fitness Essential',
    slug: 'top-fitness-essential',
    description:
      'Top com sustentação média, alças reguláveis e bojo removível. Confeccionado em tecido respirável para oferecer liberdade e firmeza durante o treino.',
    categorySlug: 'camisetas',
    originalPrice: 89.9,
    promoPrice: 69.9,
    featured: true,
    images: ['/images/products/p2.jpg', '/images/products/p5.jpg'],
    variants: [
      { size: 'P', color: 'Branco', stock: 6 },
      { size: 'M', color: 'Branco', stock: 9 },
      { size: 'G', color: 'Branco', stock: 4 },
      { size: 'P', color: 'Preto', stock: 5 },
      { size: 'M', color: 'Preto', stock: 8 },
      { size: 'G', color: 'Preto', stock: 2 },
      { size: 'M', color: 'Lilás', stock: 6 },
    ],
    daysAgo: 3,
  },
  {
    name: 'Conjunto Seamless Move',
    slug: 'conjunto-seamless-move',
    description:
      'Conjunto seamless com top de manga longa e legging de cintura alta. Peça única em tricô sem costuras, com elasticidade e caimento impecáveis para treinos de média e alta intensidade.',
    categorySlug: 'leggings',
    originalPrice: 249.9,
    promoPrice: 199.9,
    featured: true,
    images: ['/images/products/p3.jpg', '/images/products/p1.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 4 },
      { size: 'M', color: 'Preto', stock: 7 },
      { size: 'G', color: 'Preto', stock: 5 },
      { size: 'M', color: 'Cinza', stock: 3 },
    ],
    daysAgo: 5,
  },
  {
    name: 'Macacão Sculpt',
    slug: 'macacao-sculpt',
    description:
      'Macacão sem mangas com decote arredondado e modelagem sculpt que alonga a silhueta. Tecido com elasticidade em quatro direções, ideal para treinos e para o dia a dia.',
    categorySlug: 'macacoes',
    originalPrice: 229.9,
    featured: true,
    images: ['/images/products/p4.jpg', '/images/products/p7.jpg'],
    variants: [
      { size: 'P', color: 'Ameixa', stock: 3 },
      { size: 'M', color: 'Ameixa', stock: 6 },
      { size: 'G', color: 'Ameixa', stock: 4 },
      { size: 'GG', color: 'Ameixa', stock: 2 },
    ],
    daysAgo: 7,
  },
  {
    name: 'Camiseta Oversized Breeze',
    slug: 'camiseta-oversized-breeze',
    description:
      'Camiseta oversized em algodão leve com caimento fluido. Perfeita para aquecer, treinar ou compor looks casuais com conforto e atitude.',
    categorySlug: 'camisetas',
    originalPrice: 119.9,
    promoPrice: 94.9,
    images: ['/images/products/p5.jpg', '/images/products/p2.jpg'],
    variants: [
      { size: 'P', color: 'Off-white', stock: 7 },
      { size: 'M', color: 'Off-white', stock: 9 },
      { size: 'G', color: 'Off-white', stock: 5 },
      { size: 'M', color: 'Lilás', stock: 4 },
    ],
    daysAgo: 2,
  },
  {
    name: 'Calça Jogger Flex',
    slug: 'calca-jogger-flex',
    description:
      'Calça jogger com punho elástico, bolsos laterais e cordão ajustável. Tecido leve e resistente, pensado para acompanhar o corpo com liberdade em qualquer rotina.',
    categorySlug: 'calcas',
    originalPrice: 189.9,
    images: ['/images/products/p6.jpg', '/images/products/p10.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 5 },
      { size: 'M', color: 'Preto', stock: 8 },
      { size: 'G', color: 'Preto', stock: 6 },
      { size: 'GG', color: 'Preto', stock: 3 },
      { size: 'M', color: 'Grafite', stock: 4 },
    ],
    daysAgo: 10,
  },
  {
    name: 'Macacão Move Free',
    slug: 'macacao-move-free',
    description:
      'Macacão com alças reguláveis e pernas largas, desenvolvido para oferecer mobilidade e frescor. Uma peça versátil que transita do treino ao descanso com elegância.',
    categorySlug: 'macacoes',
    originalPrice: 259.9,
    promoPrice: 219.9,
    images: ['/images/products/p7.jpg', '/images/products/p4.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 4 },
      { size: 'M', color: 'Preto', stock: 5 },
      { size: 'G', color: 'Preto', stock: 3 },
      { size: 'M', color: 'Verde Musgo', stock: 2 },
    ],
    daysAgo: 12,
  },
  {
    name: 'Legging Alta Performance',
    slug: 'legging-alta-performance',
    description:
      'Legging com cintura dupla e bolso interno invisível. Tecido de alta performance com controle de umidade, perfeito para corrida, musculação e treinos funcionais.',
    categorySlug: 'leggings',
    originalPrice: 199.9,
    images: ['/images/products/p8.jpg', '/images/products/p9.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 6 },
      { size: 'M', color: 'Preto', stock: 10 },
      { size: 'G', color: 'Preto', stock: 7 },
      { size: 'GG', color: 'Preto', stock: 4 },
      { size: 'M', color: 'Azul Marinho', stock: 3 },
    ],
    daysAgo: 4,
  },
  {
    name: 'Top Suporte Forte',
    slug: 'top-suporte-forte',
    description:
      'Top de sustentação alta com alças largas e costas nadador. Estrutura firme e confortável para treinos intensos, com tecido de secagem rápida.',
    categorySlug: 'camisetas',
    originalPrice: 99.9,
    images: ['/images/products/p9.jpg', '/images/products/p3.jpg'],
    variants: [
      { size: 'P', color: 'Preto', stock: 5 },
      { size: 'M', color: 'Preto', stock: 7 },
      { size: 'G', color: 'Preto', stock: 4 },
      { size: 'M', color: 'Rosa', stock: 3 },
    ],
    daysAgo: 6,
  },
  {
    name: 'T-shirt Comfort Fit',
    slug: 't-shirt-comfort-fit',
    description:
      'T-shirt de modelagem confortável com toque suave e caimento reto. Uma peça essencial para o treino e para os momentos de descanso.',
    categorySlug: 't-shirts',
    originalPrice: 109.9,
    promoPrice: 89.9,
    images: ['/images/products/p10.jpg', '/images/products/p6.jpg'],
    variants: [
      { size: 'P', color: 'Branco', stock: 0 },
      { size: 'M', color: 'Branco', stock: 0 },
      { size: 'G', color: 'Branco', stock: 0 },
      { size: 'GG', color: 'Branco', stock: 0 },
      { size: 'M', color: 'Lilás', stock: 0 },
    ],
    daysAgo: 8,
  },
];

async function seedCategories() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`✓ ${categories.length} categorias verificadas`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Administrador';

  if (!email || !password) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD no .env para criar o administrador.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD deve ter pelo menos 8 caracteres.');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== 'ADMIN') {
      throw new Error(`O e-mail ${email} já está cadastrado como cliente. Escolha outro ADMIN_EMAIL.`);
    }
    console.log(`✓ Administrador já existe: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      name,
      email,
      phone: '(11) 99999-9999',
      passwordHash,
      role: 'ADMIN',
    },
  });
  console.log(`✓ Administrador criado: ${email}`);
}

async function seedSettings() {
  const existing = await prisma.setting.findUnique({ where: { key: 'store' } });
  if (existing) {
    console.log('✓ Configurações da loja já existem');
    return;
  }

  const whatsapp = (process.env.WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  const settings: StoreSettings = {
    ...DEFAULT_SETTINGS,
    whatsapp: whatsapp.length >= 10 ? whatsapp : '',
  };

  await prisma.setting.create({
    data: { key: 'store', value: settings as unknown as Prisma.InputJsonValue },
  });
  console.log('✓ Configurações iniciais da loja criadas');
}

async function seedDemoProducts() {
  if (process.env.SEED_DEMO !== 'true') {
    console.log('• Catálogo de demonstração desativado (SEED_DEMO != true)');
    return;
  }

  const categoryMap = new Map(
    (await prisma.category.findMany()).map((category) => [category.slug, category.id]),
  );

  let created = 0;
  for (const product of demoProducts) {
    const existing = await prisma.product.findUnique({ where: { slug: product.slug } });
    if (existing) {
      continue;
    }

    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) {
      console.warn(`Categoria ${product.categorySlug} não encontrada para ${product.name}`);
      continue;
    }

    await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        categoryId,
        originalPrice: new Prisma.Decimal(product.originalPrice.toFixed(2)),
        promoPrice: product.promoPrice
          ? new Prisma.Decimal(product.promoPrice.toFixed(2))
          : null,
        featured: product.featured ?? false,
        images: {
          create: product.images.map((url, index) => ({
            url,
            alt: product.name,
            isMain: index === 0,
            position: index,
          })),
        },
        variants: {
          create: product.variants.map((variant) => ({
            size: variant.size,
            color: variant.color,
            stock: variant.stock,
          })),
        },
        createdAt: new Date(Date.now() - product.daysAgo * 86400000),
      },
    });
    created += 1;
  }

  console.log(`✓ ${created} produto(s) de demonstração criado(s)`);
}

async function main() {
  console.log('Iniciando seed da Tendência Fitness...');
  await seedCategories();
  await seedAdmin();
  await seedSettings();
  await seedDemoProducts();
  console.log('Seed concluído.');
}

main()
  .catch((error) => {
    console.error('Falha no seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
