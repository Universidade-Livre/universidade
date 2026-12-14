# Plataforma Cursos UBL (Universidade Brasileira Livre)

Portal de estudos open-source inspirado na iniciativa da **Universidade Brasileira Livre (UBL)**. Centraliza currículos gratuitos, permitindo visualizar a grade curricular, acompanhar progresso (offline via `localStorage` ou sincronizado em conta) e assistir às aulas diretamente pela plataforma.

## Stack

- **Frontend / Fullstack:** Next.js 16 (App Router + Turbopack), React 19, TypeScript 7, Tailwind CSS 4
- **API & Estado:** tRPC 11, TanStack Query, Zustand
- **Banco & Auth:** PostgreSQL 18, Prisma 8 (`@prisma/orm-postgres` + `pg`), Better Auth
- **Qualidade & Testes:** Oxlint, Knip, Vitest
- **Infra:** Node.js 24 LTS, Docker Compose (`compose.yaml` + `docker/`)

---

## Início Rápido (Para Contribuidores)

### Pré-requisitos
- **Node.js 24+** (veja `.tool-versions`)
- **Docker** (Docker Desktop ou Docker Engine)

### Rodando em 3 comandos

```bash
# 1. Instale as dependências
pnpm install

# 2. Suba o banco, emita o contrato Prisma 8, aplique o schema e popule os cursos iniciais
pnpm setup

# 3. Inicie a aplicação
pnpm dev
```

Acesse `http://localhost:3000`.

> **Zero configuração obrigatória:** todas as variáveis de ambiente ([`.env.example`](.env.example) / [`env.ts`](src/shared/lib/env.ts)) possuem valores padrão prontos para teste local (`postgresql://ubl:ubl@localhost:5432/ubl`). Você só precisa definir `DATABASE_URL` ou `BETTER_AUTH_SECRET` quando quiser conectar um banco externo ou ir para produção.

---

## Estrutura do Projeto

O repositório usa **Monolito Modular por Features** — veja os detalhes completos em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md):

- `src/app/` — Rotas do Next.js App Router e API handlers (`/api/auth`, `/api/trpc`)
- `src/features/` — Módulos de frontend por domínio (`auth/`, `courses/`, `home/`, `progress/`)
- `src/server/` — Backend isolado (`db/`, `auth/`, `security/`, `repositories/`, `services/`, `trpc/`, `actions/`)
- `src/shared/` — UI base (`components/ui`), layout, helpers (`env.ts`, `routes.ts`, `time.ts`) e tipos
- `docker/` — Dockerfiles e Compose de produção (`nextjs.Dockerfile`, `prisma.Dockerfile`, `compose.prod.yml`)
- `tests/unit/` — Testes unitários (Vitest)
- `scripts/` — Setup automatizado (`setup.mjs`) e scripts de seed

---

## Como o Docker Funciona

| Arquivo | Uso | Comando |
| --- | --- | --- |
| `compose.yaml` (padrão) | Desenvolvimento local (sobe apenas PostgreSQL 18 com healthcheck) | `pnpm db:up` / `pnpm db:down` |
| `compose.yaml` (`--profile full`) | Teste local fullstack em containers (Postgres + Prisma + Next.js Node 24) | `pnpm docker:full` / `pnpm docker:full:down` |
| `docker/compose.prod.yml` | Deploy em produção via GHCR (usado pelo workflow `ci-cd.yml`) | `docker compose -f docker/compose.prod.yml up -d` |

---

## Scripts Principais

| Comando | O que faz |
| --- | --- |
| `pnpm setup` | Cria `.env`, sobe Postgres, emite contrato Prisma 8, aplica schema e popula cursos iniciais |
| `pnpm dev` | Inicia o servidor Next.js em modo desenvolvimento |
| `pnpm check` | Executa as 3 validações essenciais: `oxlint`, `tsc --noEmit` e `vitest` |
| `pnpm test` / `pnpm test:watch` | Executa os testes unitários em `tests/unit/` |
| `pnpm lint` / `pnpm lint:fix` | Executa o Oxlint (com opção de correção automática) |
| `pnpm build` | Gera o build de produção do Next.js |
| `pnpm db:emit` | Emite `src/server/db/contract.json` e `contract.d.ts` a partir de `contract.prisma` |
| `pnpm db:update` | Aplica alterações de `src/server/db/contract.prisma` no banco local |
| `pnpm db:verify` | Verifica se o banco e a assinatura do contrato estão sincronizados |
| `pnpm db:studio` | Abre o Prisma Studio para inspecionar o banco |

---

## Como Contribuir

1. Faça um **Fork** do projeto e crie uma branch (`git switch -c feat/minha-melhoria`).
2. Rode `pnpm install && pnpm setup` para preparar o ambiente (em novas worktrees Git, `pnpm install --offline` reutiliza o store local).
3. Antes de abrir o PR, valide com `pnpm check` (mesma checagem leve executada no CI apenas em PRs) e consulte [`docs/MANUAL_TESTING.md`](docs/MANUAL_TESTING.md) se alterar fluxos de usuário.
4. Use commits no padrão Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`).

---

## Aviso Legal

Projeto **educacional** e **sem fins lucrativos**. Nenhum conteúdo de vídeo é hospedado diretamente nos servidores deste projeto.

**Referências:** [Universidade Brasileira Livre - Ciência da Computação](https://github.com/Universidade-Livre/ciencia-da-computacao)
