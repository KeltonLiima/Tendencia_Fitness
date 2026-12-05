import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Tendência Fitness API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health responde ok com o banco conectado', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);

    expect(response.body).toMatchObject({ status: 'ok', database: 'up' });
  });

  it('GET /api/products retorna o catálogo paginado', async () => {
    const response = await request(app.getHttpServer()).get('/api/products?limit=3').expect(200);

    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBeLessThanOrEqual(3);
    expect(response.body).toHaveProperty('total');
    expect(response.body).toHaveProperty('totalPages');
  });

  it('GET /api/settings retorna as configurações públicas da loja', async () => {
    const response = await request(app.getHttpServer()).get('/api/settings').expect(200);

    expect(response.body).toHaveProperty('storeName');
    expect(Array.isArray(response.body.heroSlides)).toBe(true);
    expect(Array.isArray(response.body.promoBanners)).toBe(true);
  });

  it('GET /api/admin/dashboard exige autenticação', async () => {
    await request(app.getHttpServer()).get('/api/admin/dashboard').expect(401);
  });

  it('POST /api/auth/login autentica o administrador criado pelo seed', async () => {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    expect(email).toBeTruthy();
    expect(password).toBeTruthy();

    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password })
      .expect(201);

    expect(response.body.user.role).toBe('ADMIN');
    expect(typeof response.body.token).toBe('string');
  });
});
