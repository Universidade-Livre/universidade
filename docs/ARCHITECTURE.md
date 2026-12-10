# Arquitetura do Projeto — Plataforma UBL

A aplicação segue o padrão de **Monolito Modular por Features** sobre Next.js App Router. O objetivo é permitir que qualquer pessoa da comunidade clone o repositório, entenda em segundos onde cada parte mora e contribua sem misturar código de cliente, servidor e infraestrutura.

---

## Visão Geral de Pastas

```text
UBL/
├── docker/                         # Dockerfiles e Compose de produção
│   ├── compose.prod.yml
│   ├── nextjs.Dockerfile
│   └── prisma.Dockerfile
├── docs/                           # Documentação técnica e QA manual
├── scripts/                        # Setup automatizado (setup.mjs) e seed CLI
├── tests/                          # Testes automatizados fora de src/
│   └── unit/
└── src/
    ├── app/                        # Rotas Next.js (App Router) e endpoints HTTP (/api/auth, /api/trpc)
    ├── assets/                     # Imagens estáticas importadas pelos componentes
    ├── features/                   # UI e estado organizados por domínio de produto
    │   ├── auth/                   # Telas e formulários de login/cadastro
    │   ├── courses/                # Grade curricular, livros e grafo de pré-requisitos
    │   ├── home/                   # Hero, seções e painel "Continue onde parou"
    │   └── progress/               # Player de aula, sidebar, hooks, cálculos e store localStorage
    ├── server/                     # Backend isolado (server-only)
    │   ├── actions/                # Next.js Server Actions (login, sign-up, logout)
    │   ├── auth/                   # Configuração Better Auth (conectada ao pgPool)
    │   ├── db/                     # Prisma 8 (client.ts, contract.prisma, contract.json/d.ts, seed.sql)
    │   ├── mappers/                # Conversão Model (DB) -> DTO/Interface (App)
    │   ├── models/                 # Tipos internos da camada de persistência
    │   ├── repositories/           # Consultas Prisma 8 (db.orm / db.sql)
    │   ├── security/               # Rate limiter (memória por padrão ou Postgres opcional)
    │   ├── services/               # Regras de negócio e cache (unstable_cache)
    │   └── trpc/                   # Contexto e routers tRPC
    └── shared/                     # Código isomórfico reutilizado por app, features e server
        ├── components/             # UI base (shadcn), layout (navbar, footer) e comuns (VideoPlayer)
        ├── lib/                    # env.ts, routes.ts, time.ts, utils.ts, trpc.ts, auth-client.ts
        └── types/                  # Interfaces compartilhadas de cursos e progresso
```

---

## Regras de Fronteira (Para Contribuidores)

1. **`src/server/` nunca é importado em Client Components** (apenas em Server Components, Server Actions, API Routes e outros arquivos de `src/server/`).
2. **`src/features/<domínio>/`** concentra tudo de um domínio de frontend (componentes, hooks, stores, helpers puros).
3. **`src/shared/`** contém apenas utilitários, tipos e componentes genéricos sem acoplamento a regras de uma feature específica.
4. **Progresso do estudante (`src/features/progress/`):**
   - **Visitante anônimo:** salvo em `localStorage` via Zustand (`user-lesson-progress-store.ts`).
   - **Usuário autenticado:** salvo no PostgreSQL via tRPC (`userLessonProgress`), com query agregada única no servidor (`getGroupedSubjects`) e sincronização automática do progresso local ao fazer login (`syncLessons`).
5. **Variáveis de ambiente ([`env.ts`](../src/shared/lib/env.ts)):**
   - Todas as variáveis (`DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`) são opcionais em fase de teste, com padrões seguros para rodar localmente (`postgresql://ubl:ubl@localhost:5432/ubl` e `http://localhost:3000`) sem exigir configuração manual.
