# Plataforma Cursos UBL (Universidade Brasileira Livre)

Portal de estudos open-source inspirado na iniciativa da **Universidade Brasileira Livre (UBL)**. Centraliza conteúdos educacionais gratuitos, permitindo que estudantes visualizem a grade curricular, acompanhem seu progresso (offline via `localStorage` ou sincronizado em conta) e assistam às aulas diretamente pela plataforma.

## Stack

- **Frontend / Fullstack:** Next.js 16 (App Router + Turbopack), React 19, TypeScript 7, Tailwind CSS 4
- **API & Estado:** tRPC 11, TanStack Query, Zustand
- **Banco & Auth:** PostgreSQL 18, Prisma 8 (`@prisma/orm-postgres` + `pg`), Better Auth
- **Qualidade & Testes:** Oxlint, Knip, Vitest
- **Infra:** Node.js 24 LTS, Docker Compose (`compose.yaml` e `docker-compose.prod.yml`)

---

## Início Rápido (Desenvolvimento Local)

### Pré-requisitos
- **Node.js 24+** (veja `.tool-versions`)
- **Docker** (Docker Desktop ou Docker Engine)

### Subindo em 3 comandos

```bash
# 1. Instale as dependências
npm install

# 2. Configure o ambiente automaticamente (.env + Postgres + Prisma + migrations + cursos iniciais)
npm run setup

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000`. As migrations já populam automaticamente os cursos, disciplinas e aulas iniciais.

---

## Variáveis de Ambiente

Existe um único arquivo de referência: [`.env.example`](.env.example).

| Variável | Descrição | Valor padrão em dev |
| --- | --- | --- |
| `POSTGRES_HOST` | Host do PostgreSQL (`postgres` dentro do Docker) | `localhost` |
| `POSTGRES_PORT` | Porta do PostgreSQL | `5432` |
| `POSTGRES_DB` | Nome do banco | `ubl` |
| `POSTGRES_USER` | Usuário do banco | `ubl` |
| `POSTGRES_PASSWORD` | Senha do banco (**trocar em produção**) | `ubl-dev-password-change-in-production` |
| `BETTER_AUTH_URL` | URL pública da aplicação | `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Segredo de sessão (>= 32 chars, **trocar em produção**) | `ubl-dev-secret-change-me-in-production-32-chars` |

---

## Como o Docker Funciona no Projeto

| Arquivo | Uso | Comando |
| --- | --- | --- |
| `compose.yaml` (padrão) | Desenvolvimento local (sobe apenas o PostgreSQL com healthcheck) | `npm run db:up` / `npm run db:down` |
| `compose.yaml` (`--profile full`) | Teste local fullstack containerizado (Postgres + Migrations + Next.js em Node 24 distroless, sem rede externa) | `npm run docker:full` / `npm run docker:full:down` |
| `docker-compose.prod.yml` | Deploy em produção via GHCR (usado pelo workflow `ci-cd.yml`) | `docker compose -f docker-compose.prod.yml up -d` |

---

## Scripts Principais

| Comando | O que faz |
| --- | --- |
| `npm run setup` | Cria `.env` (se não existir), sobe Postgres, emite o contrato Prisma 8 (`contract.json`/`contract.d.ts`) e aplica o schema no banco |
| `npm run dev` | Inicia o servidor Next.js em modo desenvolvimento |
| `npm run check` | Executa todas as verificações: `tsc`, `oxlint`, `knip` e `vitest` |
| `npm test` / `npm run test:watch` | Executa os testes unitários com Vitest |
| `npm run lint` / `npm run lint:fix` | Executa o Oxlint (com opção de correção automática) |
| `npm run build` | Gera o build de produção do Next.js |
| `npm run db:studio` | Abre o Prisma Studio para inspecionar o banco |
| `npm run db:emit` | Emite `src/prisma/contract.json` e `src/prisma/contract.d.ts` a partir de `src/prisma/contract.prisma` |
| `npm run db:update` | Aplica alterações de `src/prisma/contract.prisma` diretamente no banco local |
| `npm run db:verify` | Verifica se o schema do banco e a assinatura do contrato estão sincronizados |

---

## Testes e Qualidade

- **Testes automatizados:** `npm test` (unitários em `src/lib/__tests__/`).
- **Verificação completa antes do PR:** `npm run check && npm run build` (mesma suíte executada automaticamente em `.github/workflows/ci.yml`).
- **Testes manuais (QA):** siga o roteiro estruturado em [docs/MANUAL_TESTING.md](docs/MANUAL_TESTING.md).

---

## Como Contribuir

1. Faça um **Fork** do projeto.
2. Crie uma branch descritiva (`git switch -c feat/minha-melhoria`).
3. Rode `npm run setup` e faça suas alterações.
4. Valide localmente com `npm run check` e `npm run build`.
5. Use commits no padrão Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`).
6. Abra um **Pull Request** — o CI validará automaticamente tipos, lint, dependências, testes e build.

---

## Aviso Legal

Este é um projeto **educacional** e **sem fins lucrativos**. Nenhum conteúdo de vídeo é hospedado diretamente nos servidores deste projeto.

**Referências:** [Universidade Brasileira Livre - Ciência da Computação](https://github.com/Universidade-Livre/ciencia-da-computacao)
