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
    │   ├── services/               # Regras de negócio e cache ("use cache")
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
   - **Usuário autenticado:** salvo no PostgreSQL via tRPC (`userLessonProgress`), com fonte única da verdade em `user_lesson_progress` via `getSnapshot` e sincronização automática ao fazer login (`syncLessons`).
5. **Variáveis de ambiente ([`env.ts`](../src/shared/lib/env.ts)):**
   - Todas as variáveis (`DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`) são opcionais em fase de teste, com padrões seguros para rodar localmente (`postgresql://ubl:ubl@localhost:5432/ubl` e `http://localhost:3000`) sem exigir configuração manual.

---

## Guia para Contribuidores (Banco, Queries e Tipos)

### 1. Modelo de Dados (Cursos Livres, Trilhas e Progresso)

- **Cursos livres / disciplinas (`Subject`):** unidade principal de estudo. Podem existir de forma independente (0 semestres) ou aparecer em uma ou mais trilhas universitárias. Possuem métricas desnormalizadas (`lessonsCount`, `lessonsDurationSeconds`, `firstLessonId`) para evitar `COUNT`/`SUM` repetidos no catálogo.
- **Trilhas universitárias (`Course` → `Semester` → `SemesterSubject`):** organizam disciplinas (`Subject`) em etapas numeradas (`number > 0`). Pré-requisitos (`SubjectPrerequisite`) pertencem a um `Course` específico e nunca podem apontar uma disciplina para si mesma.
- **Aulas (`Lesson`) e livros (`SubjectBook`):** pertencem a um `Subject`. Livros possuem unicidade por `(subjectId, url)`.
- **Progresso do estudante (`UserLessonProgress` — fonte única da verdade):** registra cada aula concluída (`(userId, lessonId)` + `completedAt`). A contagem por disciplina, a última aula concluída (`lastLessonId`) e a ordenação da seção *"Continue onde parou"* são derivadas diretamente dessa tabela via agregação indexada em `(userId, completedAt)`, evitando qualquer dessincronização entre tabelas.

### 2. Fluxo de Tipos Derivados do Contrato (`contract.prisma` → `contract.d.ts`)

O Prisma 8 usa `src/server/db/contract.prisma` como fonte única de verdade. Ao alterar o schema:

1. Edite `src/server/db/contract.prisma` e execute `pnpm db:emit` para regerar `contract.json` e `contract.d.ts`.
2. **Nunca edite `contract.json` ou `contract.d.ts` manualmente.**
3. Os modelos em `src/server/models/*.model.ts` derivam seus campos escalares diretamente de `Scalars<Models.public_*>` (gerado em `contract.d.ts`). Se uma coluna mudar de tipo ou nulabilidade, o TypeScript aponta imediatamente qualquer divergência nos repositories e mappers.
4. Para consultas com `db.raw.sql` que retornam agregados `pg/json@1` (`json_agg`), valide o payload com [`parseJsonArrayColumn`](../src/server/repositories/json-column.ts) + Zod — **nunca** use casts `as unknown as`.

### 3. Publicação (`isPublished`) e Estratégia de Cache

- Todas as consultas públicas de catálogo, trilhas, disciplinas, aulas e progresso filtram `isPublished = true` em `course` e `subject`, evitando que rascunhos vazem para rotas públicas, badges de trilhas ou grafos de pré-requisitos.
- O projeto utiliza o modelo moderno de cache do **Next.js 16** (`cacheComponents: true` + `partialPrefetching: true` em [`next.config.ts`](../next.config.ts)):
  - **Padrões centralizados ([`src/server/services/cache.ts`](../src/server/services/cache.ts)):** `CACHE_PROFILES`, `CACHE_TAGS` (tags gerais + builders granulares como `courseBySlug`, `subjectBySlugOrId`, `lessonById`) e `CACHE_CONTROL` evitam strings soltas nos serviços, Route Handlers e rate limiter.
  - **Perfil `cacheLife(CACHE_PROFILES.catalog)`:** `stale: 1h` (client router), `revalidate: 24h` (SWR no servidor) e `expire: 7d` (expiração máxima).
  - **Funções de catálogo (`"use cache"`):** [`course.service.ts`](../src/server/services/course.service.ts), [`subject.service.ts`](../src/server/services/subject.service.ts) e [`lesson.service.ts`](../src/server/services/lesson.service.ts) usam `"use cache"`, `cacheLife(CACHE_PROFILES.catalog)` e `cacheTag(...)` explícitos no ponto de chamada.
  - **Sem configs legadas:** `unstable_cache`, `export const revalidate`, `export const dynamic = "force-dynamic"` e `generateStaticParams = () => []` foram removidos. Rotas dinâmicas e listas que consultam o banco isolam a leitura assíncrona em `<Suspense>` (e `connection()` nas listas estáticas) para garantir que `next build` conclua sem conexão com o PostgreSQL.
  - **Progresso do estudante e rotas privadas:** nunca entram em `"use cache"`. Permanecem dinâmicos via `/api/trpc` (`Cache-Control: private, no-store`), `/api/health` (`Cache-Control: no-store`) e respostas `429` do rate limiter (`Cache-Control: no-store`), com cache otimista apenas no cliente via TanStack Query (`staleTime` de 5 min).
  - **Invalidação no Next.js 16:** quando houver Server Actions administrativas, use `updateTag(...)` para leitura imediata (*read-your-own-writes*) ou `revalidateTag("course", "max")` para revalidação SWR em background.
  - **Nota sobre Docker `standalone`:** o handler nativo de `"use cache"` mantém o cache em memória por instância; em deploys Docker com múltiplas réplicas, configure um `cacheHandlers` compartilhado (ex.: Redis).

### 4. Guardrails Automáticos (`pnpm check`)

Antes de abrir um PR, rode sempre `pnpm check` (que executa `oxlint`, `next typegen && tsc --noEmit` e `vitest run`):

- **Lints em tempo de execução (Prisma 8):** fora de produção, [`src/server/db/client.ts`](../src/server/db/client.ts) ativa o middleware `lints()` em modo `permissive` — mutações sem `WHERE` (`deleteWithoutWhere`, `updateWithoutWhere`, `readOnlyMutation`) falham imediatamente com erro, enquanto avisos informativos (`selectStar`, `noLimit`) são apenas registrados em log.
- **Testes de fronteira arquitetural ([`architecture-boundaries.test.ts`](../tests/unit/architecture-boundaries.test.ts)):** garantem que nenhum arquivo em `src/features/` ou `src/shared/` importe código de runtime de `@/server/*` (exceto `import type` e Server Actions em `@/server/actions/`), que todo arquivo TypeScript em `src/server/` declare `import "server-only"` ou `"use server"`, e que nenhum repository contenha `as unknown as`.
- **Validação de slugs ([`params.schema.ts`](../src/shared/schemas/params.schema.ts)):** `SLUG_REGEX` espelha o `@@check` do PostgreSQL (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), rejeitando parâmetros malformados antes de consultar o banco.
