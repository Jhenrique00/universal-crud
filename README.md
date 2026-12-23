# CRUD Universal

> **CRUD Universal** — uma base full-stack modular para criar e administrar entidades com validação, busca, permissões e persistência. Projeto desenvolvido como referência técnica.

## Visão Geral

Este repositório demonstra uma arquitetura **full-stack** em TypeScript composta por:

- **Front-end (`frontend/`):** React 19, TypeScript, Vite, Tailwind CSS, Radix/shadcn UI e Zod.
- **Back-end (`backend/`):** Node.js, TypeScript, Express, PostgreSQL (`pg`), Zod, JWT, bcryptjs, Helmet, CORS e Swagger/OpenAPI.
- **Banco de dados:** PostgreSQL com migrações SQL versionadas (`backend/src/db/migrations/`), índices parciais para *soft delete* e *optimistic locking* (`version`).
- **Infraestrutura e Qualidade:** Docker Compose, testes unitários e de integração com Vitest/Supertest e pipeline CI no GitHub Actions.

## Estrutura do Projeto

```text
universal-crud/
├── backend/
│   ├── src/
│   │   ├── config/          # Validação de variáveis de ambiente (Zod)
│   │   ├── db/
│   │   │   ├── migrations/  # Migrações SQL versionadas
│   │   │   ├── migrate.ts   # Executor idempotente de migrações
│   │   │   ├── pool.ts      # Pool de conexões PostgreSQL
│   │   │   └── seed.ts      # Dados de demonstração (fictícios)
│   │   ├── docs/            # Especificação OpenAPI 3.0 (Swagger UI)
│   │   ├── middleware/      # Autenticação JWT, RBAC e erros padronizados
│   │   ├── routes/          # Auth, Entities e Records (CRUD dinâmico)
│   │   ├── utils/           # AppError e validador dinâmico (Zod)
│   │   ├── app.ts
│   │   └── server.ts
│   └── Dockerfile
├── frontend/                # Interface web responsiva (React + TS + Vite)
├── .github/workflows/ci.yml # Pipeline de lint, testes e build
├── docker-compose.yml       # PostgreSQL + API local
└── README.md
```

## Como Executar Localmente

### 1. Subir PostgreSQL e Back-end com Docker

```bash
docker compose up -d --build
```

### 2. Executar migrações e seed (dados fictícios)

```bash
cd backend
cp .env.example .env
npm install
npm run migrate
npm run seed
```

Credenciais **fictícias** apenas para teste local:
- Admin: `admin@demo.example.com` / `demo-admin-1234`
- Usuário: `user@demo.example.com` / `demo-user-1234`

> **Aviso:** Nunca utilize estas credenciais ou o `JWT_SECRET` de exemplo em produção.

### 3. Executar Front-end

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A interface estará disponível em `http://localhost:5173` e a documentação interativa da API (Swagger UI) em `http://localhost:3001/api/docs`.

## Endpoints Principais

| Método | Rota | Descrição | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Status da API | Pública |
| `POST` | `/api/auth/register` | Cadastro de usuário | Pública |
| `POST` | `/api/auth/login` | Login e emissão de JWT | Pública |
| `GET` | `/api/auth/me` | Dados do usuário autenticado | Bearer JWT |
| `GET` | `/api/entities` | Lista entidades configuradas | Bearer JWT |
| `POST` | `/api/entities` | Cria nova entidade dinâmica | Admin |
| `DELETE` | `/api/entities/:slug` | Remove entidade não-core | Admin |
| `GET` | `/api/entities/:slug/records` | Lista registros (paginação, busca, filtro) | Bearer JWT |
| `POST` | `/api/entities/:slug/records` | Cria registro validado dinamicamente | Bearer JWT |
| `GET` | `/api/entities/:slug/records/:id` | Detalha um registro | Bearer JWT |
| `PUT` | `/api/entities/:slug/records/:id` | Atualiza registro com controle de `version` | Bearer JWT |
| `DELETE` | `/api/entities/:slug/records/:id` | Soft delete do registro | Bearer JWT |

## Decisões Técnicas

1. **Schema dinâmico com Zod (`buildRecordValidator`):** cada entidade define seus campos em JSONB (`entities.fields`), e a API gera em tempo de execução um validador Zod estrito — sem duplicar tabelas ou rotas.
2. **Erros padronizados (`errorHandler`):** todas as falhas retornam `{ error: { code, message, details? } }`, mapeando erros do Zod e códigos do PostgreSQL (`23505`, `22P02`).
3. **Concorrência e Soft Delete:** registros usam `version` (optimistic locking) e `deleted_at` com índice parcial em registros ativos.
4. **Segurança básica:** `helmet`, `cors`, senhas com `bcryptjs`, autenticação JWT e autorização por papel (`admin`/`user`).

## Limitações Atuais

- O `frontend/` ainda mantém a camada de serviço original baseada em Supabase (`src/services/supabase.ts`); a integração direta do front-end com a nova API REST Express (`backend/`) está pendente.
- Os testes de integração atuais cobrem saúde da API, autenticação obrigatória e tratamento de rota 404 sem banco real; testes CRUD completos com PostgreSQL em container de CI ainda precisam ser adicionados.
- Não há *refresh token*, revogação de JWT nem *rate limiting* implementados nesta versão.
