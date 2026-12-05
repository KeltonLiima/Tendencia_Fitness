# Tendência Fitness — Leiame do projeto

Loja virtual de moda fitness feminina com vitrine responsiva, carrinho, cadastro/login, pedidos e painel administrativo. O checkout registra o pedido no banco e direciona a cliente para o WhatsApp da loja com o resumo da compra.

Este é o arquivo **`README.md`** (o "leiame" do projeto). Ele fica na raiz da pasta `Tendencia_Fitness` e explica como abrir, configurar, rodar e publicar o sistema.

---

## 1. Visão geral

**Frontend**

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- React Router
- Axios
- React Hook Form + Zod
- Layout responsivo (desktop e celular)

**Backend**

- NestJS 11 + TypeScript
- API REST com prefixo `/api`
- Prisma ORM 6
- PostgreSQL
- JWT + bcrypt
- Validação com `class-validator`
- Upload local de imagens no banco
- Recuperação de senha por SMTP (opcional em desenvolvimento)

**Principais recursos**

- Vitrine com categorias, busca, ordenação e paginação
- Produto com seleção de tamanho/cor e estoque por variante
- Carrinho persistido no navegador
- Cadastro, login e recuperação de senha
- Checkout que cria pedido real no banco
- Mensagem automática de WhatsApp com itens, tamanhos, cores e totais
- Área da cliente com histórico e acompanhamento do pedido
- Painel admin com dashboard, produtos, categorias, pedidos e configurações da loja
- Estoque controlado por variante (tamanho + cor)
- Ranking de mais vendidos calculado apenas com pedidos confirmados
- Configuração de nome, logo, WhatsApp, contatos, slides e banners da home

---

## 2. Estrutura de pastas

```text
Tendencia_Fitness/
├── backend/
│   ├── prisma/
│   │   ├── migrations/          # Migrações versionadas
│   │   ├── schema.prisma        # Modelos do banco
│   │   └── seed.ts              # Categorias, admin, configurações e catálogo demo
│   ├── src/
│   │   ├── auth/                # Login, cadastro, perfil e senha
│   │   ├── cart/                # Validação do carrinho
│   │   ├── categories/          # Categorias públicas e admin
│   │   ├── common/              # Guards, decorators e utilitários
│   │   ├── dashboard/           # Indicadores do admin
│   │   ├── health/              # Health check
│   │   ├── orders/              # Pedidos, status, estoque e WhatsApp
│   │   ├── products/            # Catálogo, busca e CRUD admin
│   │   ├── settings/            # Configurações da loja
│   │   ├── uploads/             # Upload e armazenamento de imagens
│   │   ├── app.module.ts
│   │   └── main.ts              # CORS, Helmet, validação e porta
│   ├── test/                    # Testes e2e (smoke)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/           # Imagens locais de demonstração
│   ├── src/
│   │   ├── components/          # UI, layout, produtos, carrinho e admin
│   │   ├── contexts/            # Auth, carrinho, configurações e toasts
│   │   ├── hooks/
│   │   ├── lib/                 # API, validação, formatação e defaults
│   │   ├── pages/               # Vitrine, conta, auth e admin
│   │   ├── services/            # Chamadas à API
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── vite.config.ts
│   └── package.json
├── scripts/dev.mjs              # Sobe API e frontend juntos
├── .gitignore
├── package.json
└── README.md
```

---

## 3. Abrir no VS Code

1. Abra o VS Code.
2. Clique em **File → Open Folder** (Arquivo → Abrir Pasta).
3. Selecione a pasta raiz:

   ```text
   .
   ```

4. Se preferir pelo terminal:

   ```powershell
   code .
   ```

   Se o comando `code` não for reconhecido, no VS Code use `Ctrl+Shift+P` → **Shell Command: Install 'code' command in PATH**.

5. Para abrir este leiame dentro do VS Code, pressione `Ctrl+P`, digite `README.md` e pressione Enter.
6. Abra o terminal integrado com `Ctrl+'` (Ctrl + aspas simples).

Extensões úteis (opcionais):

- **Tailwind CSS IntelliSense** — autocomplete das classes Tailwind
- **Prisma** — destaque e formatação do `schema.prisma`
- **Error Lens** — mostra erros TypeScript na linha
- **Prettier** — formatação (o projeto não impõe uma configuração própria)

> Abra a **pasta raiz**, não apenas `frontend` ou `backend`, para enxergar o projeto completo e o README.

---

## 4. Pré-requisitos

- **Node.js 20.19+ ou 22+** (recomendado: Node 22 LTS)
- **npm 10+**
- **PostgreSQL 14+** local **ou** uma conta no **Supabase**
- Servidor **SMTP** (opcional; necessário apenas para envio real de e-mail de recuperação)

Conferir versões:

```powershell
node --version
npm --version
```

> Neste computador, o Node pode não estar no PATH padrão do PowerShell. Se `node`/`npm` não forem reconhecidos, use `C:\Program Files\nodejs\npm.cmd` ou adicione `C:\Program Files\nodejs` ao PATH. O `npm.ps1` pode ser bloqueado pela política de execução do Windows; nesse caso use `npm.cmd`.

---

## 5. Configuração rápida (resumo)

```powershell
# 1. Instale as dependências
cd backend
npm install
npm run prisma:generate

cd ..\frontend
npm install

# 2. Configure os ambientes
#    backend\.env   (copie de backend\.env.example)
#    frontend\.env  (copie de frontend\.env.example)

# 3. Prepare o banco
cd ..\backend
npm run prisma:deploy
npm run db:seed

# 4. Rode os dois serviços pela raiz
cd ..
npm run dev
```

- Frontend: `http://localhost:5173` (porta definida em `frontend/vite.config.ts`, com `host: '0.0.0.0'` para permitir acesso pela rede local).
  - Na rede local, acesse `http://IP-DA-MAQUINA:5173` e inclua essa origem em `CORS_ORIGINS` no `backend/.env`.
  - Se a porta 5173 estiver ocupada, altere `server.port` e ajuste `CORS_ORIGINS` e `FRONTEND_URL` no backend.
- API: `http://localhost:3333/api`
- Health check: `http://localhost:3333/api/health`

> O frontend em desenvolvimento usa `VITE_API_URL="/api"`. O Vite encaminha `/api` para `http://127.0.0.1:3333` (proxy configurado em `frontend/vite.config.ts`).

---

## 6. Banco de dados

### Opção A — Supabase (recomendado para produção)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra **Project Settings → Database** e copie a **Connection string** (URI).
3. No arquivo `backend/.env`, preencha:

   ```env
   DATABASE_URL="postgresql://postgres.PROJECT_REF:SENHA@HOST:PORTA/postgres"
   ```

   - Para migrações, prefira a conexão **direta** (porta `5432`) ou a **Session pooler**.
   - Se usar o pooler de transações (porta `6543`), inclua os parâmetros indicados pelo Supabase (por exemplo `?pgbouncer=true`).

4. Rode as migrações e o seed a partir da pasta `backend`:

   ```powershell
   npm run prisma:deploy
   npm run db:seed
   ```

5. No pgAdmin, cadastre um servidor com host, porta, usuário, senha e banco fornecidos pelo Supabase.

> O projeto usa apenas `DATABASE_URL`; não há `DIRECT_URL` separada no `schema.prisma`.

### Opção B — PostgreSQL local

1. Instale o PostgreSQL (14 ou superior).
2. Crie o banco:

   ```sql
   CREATE DATABASE tendencia_fitness;
   ```

   Ou pelo terminal:

   ```powershell
   createdb -U postgres tendencia_fitness
   ```

3. Ajuste `backend/.env`:

   ```env
   DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/tendencia_fitness?schema=public"
   ```

4. Rode:

   ```powershell
   cd backend
   npm run prisma:migrate
   npm run db:seed
   ```

### Opção C — PostgreSQL portátil já usado neste ambiente

Este projeto foi verificado com um PostgreSQL 17 portátil em:

```text
C:\postgresql
```

- Porta: `5433`
- Banco: `tendencia_fitness`
- Usuário: `postgres`
- Autenticação local: `trust` (sem senha)
- `backend/.env` já aponta para essa porta.

Iniciar (PowerShell):

```powershell
$root = "C:\postgresql"
& "$root\pgsql\bin\pg_ctl.exe" -D "$root\data" -l "$root\pg.log" -o "-p 5433" start
```

Parar:

```powershell
$root = "C:\postgresql"
& "$root\pgsql\bin\pg_ctl.exe" -D "$root\data" stop
```

> Essa pasta fica em `%TEMP%` e pode ser apagada pelo sistema. Para um projeto duradouro, instale o PostgreSQL como serviço do Windows ou use Supabase. Se o processo for encerrado ao fechar o terminal, mantenha um terminal dedicado aberto ou registre o PostgreSQL como serviço.

### Migrações e seed

```powershell
cd backend

# Desenvolvimento: cria/aplica migrações
npm run prisma:migrate

# Produção: aplica migrações existentes sem gerar novas
npm run prisma:deploy

# Popula categorias, admin, configurações e catálogo demo
npm run db:seed

# Interface visual do Prisma
npm run prisma:studio
```

O seed:

- Cria/verifica as 5 categorias: **Camisetas, Calças, Leggings, T-shirts e Macacões**.
- Cria o administrador usando `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`.
- Cria as configurações iniciais da loja somente se ainda não existirem.
- Cria 10 produtos de demonstração **apenas** se `SEED_DEMO="true"`.
- Não cria vendas falsas: `salesCount` começa em `0` e só aumenta quando um pedido é confirmado.
- Se o e-mail do admin já existir como cliente, o seed falha; escolha outro `ADMIN_EMAIL`.
- Alterar `ADMIN_PASSWORD` depois não muda a senha de um admin já criado.

### pgAdmin

1. Clique com o botão direito em **Servers → Register → Server**.
2. Preencha:
   - **Name:** Tendência Fitness
   - **Host:** `localhost` (ou host do Supabase)
   - **Port:** `5433` no banco portátil; `5432` no PostgreSQL padrão
   - **Maintenance database:** `tendencia_fitness` (ou `postgres` no Supabase)
   - **Username:** `postgres` (ou usuário do Supabase)
   - **Password:** a senha do seu banco
3. As tabelas ficam no schema `public`: `users`, `customers`, `categories`, `products`, `product_images`, `product_variants`, `orders`, `order_items`, `settings`.

---

## 7. Variáveis de ambiente

### Backend — `backend/.env`

Copie `backend/.env.example` para `backend/.env` e preencha.

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | Connection string do PostgreSQL/Supabase |
| `JWT_SECRET` | Sim | Chave longa e aleatória para assinar tokens |
| `JWT_EXPIRES_IN` | Não | Validade do token (padrão `7d`) |
| `PORT` | Não | Porta da API (padrão `3333`) |
| `CORS_ORIGINS` | Não | Origens permitidas, separadas por vírgula |
| `FRONTEND_URL` | Não | URL usada nos links de redefinição de senha |
| `SMTP_HOST` | Não | Servidor SMTP |
| `SMTP_URL` | Não | URL de conexão SMTP (alternativa às variáveis separadas) |
| `SMTP_PORT` | Não | Porta SMTP (padrão `587`) |
| `SMTP_USER` | Não | Usuário SMTP |
| `SMTP_PASS` | Não | Senha SMTP |
| `SMTP_FROM` | Não | Remetente dos e-mails |
| `ADMIN_NAME` | Sim (seed) | Nome do administrador |
| `ADMIN_EMAIL` | Sim (seed) | E-mail do administrador |
| `ADMIN_PASSWORD` | Sim (seed) | Senha do administrador (mínimo 8 caracteres) |
| `SEED_DEMO` | Não | `true` cria o catálogo de demonstração |
| `WHATSAPP_NUMBER` | Não | WhatsApp inicial, somente dígitos com DDI |

> Nunca comite o `backend/.env`. O `.gitignore` já ignora `.env`, mas mantém `.env.example`.

### Frontend — `frontend/.env`

```env
VITE_API_URL="/api"
```

Em desenvolvimento, `/api` é encaminhado pelo proxy do Vite para `http://127.0.0.1:3333`.

Para gerar a versão de produção (`npm run build`) apontando para outra API:

```env
VITE_API_URL="https://api.sualoja.com/api"
```

> `VITE_API_URL` é embutida no build. Depois de alterá-la, rode o build novamente.

---

## 8. Rodando o projeto

### Instalar dependências

```powershell
cd backend
npm install
npm run prisma:generate

cd ..\frontend
npm install
```

> No npm 11, os scripts de instalação de `prisma`, `@prisma/client`, `@prisma/engines` e `bcrypt` podem pedir aprovação. O `backend/package.json` já declara `allowScripts` para esses pacotes.

### Rodar os dois juntos (raiz)

```powershell
cd .
npm run dev
```

O script `scripts/dev.mjs` sobe:

- API em modo watch (`backend`)
- Frontend Vite (`frontend`)

### Rodar separadamente

Terminal 1 — API:

```powershell
cd backend
npm run start:dev
```

Terminal 2 — Frontend:

```powershell
cd frontend
npm run dev
```

### Build de produção

```powershell
cd backend
npm run build

cd ..\frontend
npm run build
```

### Produção local

```powershell
# API
cd backend
npm run prisma:deploy
npm run start:prod

# Frontend (outro terminal)
cd frontend
npm run preview
```

> O `preview` do Vite não usa o proxy de desenvolvimento. Para testar o build com `/api`, use um proxy reverso (Nginx, IIS, etc.) ou gere o build com `VITE_API_URL` apontando para a URL completa da API.

---

## 9. Acessos

| Área | URL |
|---|---|
| Vitrine | `http://localhost:5173` |
| Catálogo | `/produtos` |
| Produto | `/produto/:slug` |
| Carrinho | `/carrinho` |
| Login | `/login` |
| Cadastro | `/cadastro` |
| Minha conta | `/minha-conta` |
| Meus pedidos | `/meus-pedidos` |
| Admin | `/admin` |
| API | `http://localhost:3333/api` |
| Health check | `http://localhost:3333/api/health` |

**Administrador:** o usu?rio ? criado pelo seed com `ADMIN_EMAIL` e `ADMIN_PASSWORD` definidos em `backend/.env`. N?o publique esse arquivo.

**Cliente:** crie uma conta em `/cadastro` ou use uma conta já cadastrada.

> Troque a senha do administrador e o `JWT_SECRET` antes de publicar. Não use as credenciais de desenvolvimento em produção.

---

## 10. Como funciona o fluxo de compra

1. A cliente navega pela home ou pelo catálogo.
2. Abre um produto e escolhe **tamanho** e **cor**; o estoque exibido é o da variante.
3. Adiciona ao carrinho. O carrinho fica salvo no `localStorage`.
4. No carrinho, a API valida preços, disponibilidade, estoque e se o produto continua ativo.
5. Para finalizar, é necessário estar logada como cliente.
6. No checkout, o pedido é criado com status **Aguardando confirmação**.
7. O backend:
   - Gera um número no formato `TF-AAAAMMDD-XXXX`.
   - Salva um snapshot do nome, imagem, tamanho, cor e preço de cada item.
   - Desconta o estoque das variantes em uma transação.
   - Monta a mensagem e a URL oficial `https://wa.me/...`.
8. O frontend mostra a confirmação e abre o WhatsApp da loja.
9. A administração confirma o pedido no painel.
10. A cliente acompanha o status em **Meus pedidos**.

Pagamento, frete e prazo **não são processados pelo site**: são combinados diretamente pelo WhatsApp, conforme o fluxo da loja.

---

## 11. Regras de negócio

### Estoque

- Controlado por **variante** (`tamanho + cor`).
- Validado no carrinho e novamente na criação do pedido.
- Decrementado na criação do pedido, dentro de uma transação.
- Devolvido se o pedido for cancelado.
- Se o estoque mudar entre a validação e a finalização, a API retorna conflito e o carrinho deve ser revisado.

### Status do pedido

```text
AWAITING_CONFIRMATION → CONFIRMED | CANCELLED
CONFIRMED              → SHIPPED | DELIVERED | CANCELLED
SHIPPED                → DELIVERED
DELIVERED              → (final)
CANCELLED              → (final)
```

| Status | Significado |
|---|---|
| `AWAITING_CONFIRMATION` | Aguardando confirmação da loja |
| `CONFIRMED` | Pedido confirmado |
| `SHIPPED` | Enviado |
| `DELIVERED` | Entregue |
| `CANCELLED` | Cancelado |

### Vendas e mais vendidos

- `salesCount` só aumenta quando o pedido passa para **Confirmado**.
- Se um pedido confirmado for cancelado, as vendas são estornadas.
- O ranking de mais vendidos usa o `salesCount` real; não há números falsos.
- Com todos os produtos zerados, o desempate é por data de criação (mais recentes primeiro).

### WhatsApp

- O número é configurado em **Admin → Configurações**.
- Use somente dígitos, com DDI e DDD. Exemplo: `5511999999999`.
- Se o WhatsApp não estiver configurado, a criação do pedido é bloqueada com uma mensagem clara.
- A URL gerada usa o domínio oficial `wa.me`.

---

## 12. Painel administrativo

Acesse `/admin` com uma conta `ADMIN`.

- **Dashboard:** total de produtos, ativos, pedidos, aguardando confirmação, estoque baixo, pedidos recentes e top vendas.
- **Produtos:** criar, editar, ativar/desativar, excluir, definir preço original e promocional, categoria, imagens e variantes com estoque.
- **Categorias:** criar, editar, ativar/desativar e excluir (somente sem produtos vinculados).
- **Pedidos:** buscar, filtrar por status, abrir detalhes, confirmar, marcar como enviado/entregue e cancelar.
- **Configurações:** nome da loja, frase, logo, WhatsApp, e-mail, Instagram, endereço, até 5 slides da home e até 3 banners promocionais.

Imagens podem ser enviadas do dispositivo para o PostgreSQL ou adicionadas por URL. Limite de 5 MB por arquivo; formatos JPG, PNG e WEBP, com validacao de assinatura.

---

## 13. Armazenamento de imagens

O upload administrativo grava as imagens enviadas no PostgreSQL, sem depender de Cloudinary. Tambem e possivel adicionar imagens por URL. Formatos aceitos: JPG, PNG e WEBP, ate 5 MB por arquivo.

Em producao, defina `API_PUBLIC_URL` com a origem publica da API se frontend e backend estiverem em dominios diferentes.

---

## 14. SMTP e recuperação de senha

Preencha no `backend/.env` com credenciais reais fornecidas pelo seu provedor de e-mail. A opção `SMTP_URL` pode ser usada como alternativa ao conjunto abaixo:

```env
SMTP_HOST="smtp.exemplo.com"
SMTP_PORT=587
SMTP_USER="usuario"
SMTP_PASS="senha"
SMTP_FROM="Tendência Fitness <no-reply@exemplo.com>"
```

- Com SMTP configurado, o link de redefinição é enviado por e-mail.
- Sem SMTP válido, a solicitação retorna erro e nenhum e-mail é enviado.
- O link usa `FRONTEND_URL`; mantenha essa variável igual à URL real do frontend.
- Após alterar o `backend/.env` no Docker Compose, recrie o serviço com `docker compose up -d --build backend` para carregar as variáveis.

---

## 15. API — principais endpoints

Todas as rotas usam o prefixo `/api`.

### Públicas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Status da API e do banco |
| GET | `/products` | Catálogo com busca, categoria, ordenação e paginação |
| GET | `/products/:slug` | Detalhe do produto |
| GET | `/categories` | Categorias ativas |
| GET | `/settings` | Configurações públicas da loja |
| POST | `/cart/validate` | Valida itens do carrinho |

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro de cliente |
| POST | `/auth/login` | Login |
| POST | `/auth/forgot-password` | Solicita redefinição |
| POST | `/auth/reset-password` | Redefine com token |
| GET | `/auth/me` | Dados da conta autenticada |
| PATCH | `/auth/profile` | Atualiza nome/telefone |

### Cliente autenticado

| Método | Rota | Descrição |
|---|---|---|
| POST | `/orders` | Cria pedido |
| GET | `/orders/my` | Lista pedidos da cliente |
| GET | `/orders/my/:id` | Detalhe de um pedido da cliente |

### Administrador

| Método | Rota | Descrição |
|---|---|---|
| GET | `/admin/dashboard` | Indicadores |
| GET/POST/PUT/DELETE | `/admin/products...` | CRUD de produtos |
| GET/POST/PUT/DELETE | `/admin/categories...` | CRUD de categorias |
| GET | `/admin/orders` | Lista pedidos |
| GET | `/admin/orders/:id` | Detalhe do pedido |
| PATCH | `/admin/orders/:id/status` | Altera status |
| GET/PUT | `/admin/settings` | Configurações da loja |
| POST | `/admin/uploads/image` | Upload de imagem |

---

## 16. Scripts úteis

### Raiz

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe API e frontend juntos |

### Backend (`cd backend`)

| Comando | O que faz |
|---|---|
| `npm run start:dev` | API em modo watch |
| `npm run build` | Compila para `dist/` |
| `npm run start:prod` | Executa o build |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:migrate` | Cria/aplica migração em desenvolvimento |
| `npm run prisma:deploy` | Aplica migrações em produção |
| `npm run prisma:studio` | Abre o Prisma Studio |
| `npm run db:seed` | Popula o banco |
| `npm run test:e2e` | Testes e2e de fumaça |

### Frontend (`cd frontend`)

| Comando | O que faz |
|---|---|
| `npm run dev` | Vite em desenvolvimento |
| `npm run build` | Typecheck + build de produção |
| `npm run preview` | Pré-visualiza o build |
| `npm run typecheck` | Apenas verificação TypeScript |

---

## 17. Testes e verificação

### Backend

Com o banco rodando e o seed aplicado:

```powershell
cd backend
npm run test:e2e
```

Os testes verificam:

- Health check com banco conectado
- Listagem paginada de produtos
- Configurações públicas
- Bloqueio de rota admin sem token
- Login do administrador criado pelo seed

### Frontend

```powershell
cd frontend
npm run build
```

O build executa `tsc --noEmit` e o Vite. Também é possível rodar apenas `npm run typecheck`.

### Checklist manual sugerido

- [ ] Home carrega categorias, destaques e banners
- [ ] Catálogo filtra por categoria, busca e ordenação
- [ ] Produto alterna tamanho/cor e mostra estoque correto
- [ ] Carrinho adiciona, altera quantidade e remove
- [ ] Cadastro e login funcionam
- [ ] Checkout cria pedido e abre o WhatsApp
- [ ] Pedido aparece em **Meus pedidos**
- [ ] Admin vê o pedido, confirma e altera o status
- [ ] Cancelamento devolve estoque
- [ ] Configurações salvam e refletem na vitrine
- [ ] Layout funciona em celular e desktop

> Não há suíte automatizada de testes de interface neste projeto; a verificação do frontend é feita pelo typecheck/build e pelo checklist acima.

---

## 18. Deploy (visão geral)

### Banco

- Use Supabase ou um PostgreSQL gerenciado.
- Configure `DATABASE_URL` no ambiente do backend.
- Rode `npm run prisma:deploy` antes de iniciar a API.

### Backend

Opções: Render, Railway, Fly.io, VPS com Docker/PM2.

- Build: `npm install && npm run prisma:generate && npm run build`
- Start: `npm run prisma:deploy && npm run start:prod`
- Configure todas as variáveis do `.env` no painel do provedor.
- Para recuperação de senha, configure `FRONTEND_URL` com o endereço público do site e `SMTP_URL` com a URL de conexão SMTP do provedor, ou use `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` e `SMTP_FROM`. Sem SMTP válido, a API retorna erro e não informa que o e-mail foi enviado.
- Ajuste `CORS_ORIGINS` para o domínio real do frontend.

### Frontend

Opções: Vercel, Netlify, Cloudflare Pages ou hospedagem estática.

- Build: `npm run build`
- Diretório de saída: `frontend/dist`
- Variável de build: `VITE_API_URL=https://api.seudominio.com/api`
- Configure fallback de SPA para `index.html` (React Router).
- Use HTTPS.

### Antes de publicar

- [ ] Trocar `JWT_SECRET` por uma chave forte
- [ ] Trocar a senha do administrador
- [ ] `SEED_DEMO="false"`
- [ ] Revisar `CORS_ORIGINS`
- [ ] Configurar WhatsApp real em Admin → Configurações
- [ ] Configurar SMTP
- [ ] Substituir as imagens de demonstração
- [ ] Fazer backup do banco

---

## 19. Segurança

Já implementado:

- Senhas com hash **bcrypt** (custo 12)
- JWT com guard de autenticação
- Guard de perfil `ADMIN` nas rotas administrativas
- Validação de entrada no frontend (Zod) e no backend (`class-validator`)
- `helmet`
- CORS configurável por ambiente
- Validação de MIME e bytes reais no upload
- Segredos fora do versionamento (`.env` no `.gitignore`)

Recomendações para produção:

- Usar HTTPS sempre.
- Restringir `CORS_ORIGINS` ao domínio real.
- Não reutilizar o `JWT_SECRET` de desenvolvimento.
- Trocar a senha do admin criada pelo seed.
- Considerar rate limiting no login e nos endpoints públicos.
- Considerar cookies `httpOnly` em vez de armazenar o token no `localStorage`.
- Fazer backups periódicos do banco.

---

## 20. Solução de problemas

**`node` ou `npm` não reconhecido no PowerShell**

Adicione `C:\Program Files\nodejs` ao PATH ou use:

```powershell
& "C:\Program Files\nodejs\npm.cmd" --version
```

Se o PowerShell bloquear `npm.ps1`, use `npm.cmd`.

**Porta 5173 ocupada**

O `frontend/vite.config.ts` está configurado com a porta 5173. Se não abrir:

1. Altere `server.port` para outra porta livre.
2. Ajuste `CORS_ORIGINS` e `FRONTEND_URL` no `backend/.env` para a mesma URL.
3. Reinicie o Vite.

**API não conecta ao banco**

- Verifique se o PostgreSQL está rodando.
- Confira `DATABASE_URL`, host, porta, usuário, senha e nome do banco.
- Rode `npm run prisma:generate` e `npm run prisma:deploy`.
- Teste `http://localhost:3333/api/health`.

**Erro de CORS**

- Inclua a origem exata do frontend em `CORS_ORIGINS`, incluindo protocolo e porta.
- Separe múltiplas origens por vírgula, sem barra no final.
- Em desenvolvimento, o proxy do Vite evita CORS ao usar `/api`.

**Frontend chama a API errada**

- Confira `frontend/.env`.
- Em desenvolvimento, use `VITE_API_URL="/api"` e mantenha o proxy do Vite.
- Em produção, use a URL completa da API e gere o build novamente.

**Seed falha com e-mail já cadastrado**

O `ADMIN_EMAIL` já existe como cliente. Escolha outro e-mail ou promova o usuário existente manualmente.

**Imagens não aparecem**

- Imagens locais ficam em `frontend/public/images/...` e são referenciadas como `/images/...`.
- Imagens enviadas pelo painel ficam armazenadas no PostgreSQL.
- Verifique o console/rede do navegador para 404.

**Upload retorna 503**

O upload local armazena as imagens no PostgreSQL. Verifique a conexao com o banco e o limite de 5 MB.

**E-mail de recuperação não chega**

- Configure um SMTP real em `SMTP_URL` ou em `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` e `SMTP_FROM`.
- Confira se `FRONTEND_URL` aponta para o endereço público do site e verifique a caixa de spam.
- Sem SMTP configurado ou se o provedor rejeitar o envio, a API informa erro e não confirma o envio.

**WhatsApp não abre**

- Configure o número em Admin → Configurações.
- Use DDI + DDD, somente dígitos: `5511999999999`.
- O link oficial é `https://wa.me/<numero>`.

**Pedido não pode ser finalizado**

- Verifique se a cliente está logada.
- Verifique estoque da variante.
- Verifique se o WhatsApp da loja está configurado.

---

## 21. Imagens e créditos

As imagens de demonstração em `frontend/public/images` foram obtidas no **Pexels** e são usadas conforme a licença gratuita do site ([pexels.com/license](https://www.pexels.com/license/)).

- Elas servem apenas para demonstração.
- Substitua por fotos reais dos produtos antes de publicar.
- Os caminhos são relativos à pasta `frontend/public`.
- Fotos de produtos podem não corresponder exatamente às peças descritas.

---

## 22. Limitações conhecidas

- Pagamento e frete não são processados pelo site; são combinados pelo WhatsApp.
- Não há integração com transportadoras nem cálculo automático de frete.
- O upload local depende do PostgreSQL e aceita tambÃ©m URLs externas.
- O envio de e-mail depende de SMTP.
- Não há testes automatizados de interface.
- O token JWT fica no `localStorage`; para maior segurança, avalie cookies `httpOnly`.
- Não há rate limiting implementado.
- O catálogo demo usa imagens genéricas do Pexels.
- O ranking de mais vendidos usa apenas vendas confirmadas; com todos zerados, a ordem é por novidade.

---

## 23. Referências rápidas

- [React](https://react.dev)
- [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [NestJS](https://docs.nestjs.com)
- [Prisma](https://www.prisma.io/docs)
- [Supabase](https://supabase.com/docs)
- [WhatsApp Click to Chat](https://faq.whatsapp.com/5913398998672934)

Se algo não estiver claro, abra este arquivo no VS Code (`Ctrl+P` → `README.md`) e use a busca (`Ctrl+F`) pelo tema desejado.
