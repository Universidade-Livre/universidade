# Guia de Testes Manuais — Plataforma UBL

Este documento padroniza a validação manual dos fluxos críticos da plataforma antes de abrir PRs ou publicar novas versões.

---

## 1. Preparação do Ambiente Local

1. Garanta que o arquivo `.env` existe na raiz (baseado em `.env.dev.example`).
2. Suba o PostgreSQL via Docker e aguarde o healthcheck:
   ```bash
   npm run db:up
   ```
3. Gere o Prisma Client e aplique as migrations:
   ```bash
   npm run db:generate
   npm run db:migrate:deploy
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
5. Acesse `http://localhost:3000`.

---

## 2. Verificação Estática Obrigatória (Antes do QA Manual)

Execute o pacote completo de checks:
```bash
npm run check
```
*(Roda `tsc --noEmit`, `oxlint` e `knip`. Se `.env` não estiver carregado no shell, defina `SKIP_ENV_VALIDATION=true`.)*

Para validar o build de produção do Next.js:
```bash
npm run build
```

---

## 3. Roteiro de Testes Manuais

### CT-01 — Grade Curricular e Grafo de Pré-requisitos
- **Rota:** `/grade-curricular` → selecionar um curso (ex.: Ciência da Computação).
- **Passos:**
  1. Navegar pelas etapas/semestres e abrir a lista de livros recomendados de uma disciplina.
  2. Abrir o grafo interativo de pré-requisitos (`@xyflow/react`), dar zoom/pan e clicar em um nó.
- **Resultado esperado:**
  - Etapas, disciplinas e livros carregam sem erros no console.
  - O grafo renderiza conexões corretamente e o modal de detalhes abre ao selecionar uma disciplina.

### CT-02 — Progresso Anônimo (`localStorage`)
- **Pré-condição:** Usuário **deslogado** e `localStorage` limpo (`user-progress`).
- **Rota:** `/meu-curso` → selecionar curso → etapa → disciplina → aula.
- **Passos:**
  1. Marcar 2 aulas como concluídas na sidebar.
  2. Recarregar a página (`F5`).
  3. Voltar para `/` (Home) e verificar o bloco **"Continue onde parou"**.
  4. Desmarcar 1 aula na sidebar.
- **Resultado esperado:**
  - A checkbox e a barra de progresso atualizam **instantaneamente** (sem flicker ou delay de rede).
  - Após recarregar, o progresso permanece salvo em `localStorage`.
  - A Home exibe a disciplina com a porcentagem correta e permite ordenar por Progresso/Etapa/Curso.

### CT-03 — Cadastro, Login e Rate Limit
- **Rota:** `/sign-up` e `/login`.
- **Passos:**
  1. Cadastrar uma nova conta informando email com espaços/maiúsculas (ex.: `  Teste@Exemplo.com  `) e senha válida (>= 8 caracteres).
  2. Fazer logout pela barra de navegação.
  3. Fazer login com `teste@exemplo.com` e a mesma senha.
  4. Fazer logout e tentar login com senha incorreta **6 vezes seguidas** em menos de 1 minuto.
- **Resultado esperado:**
  - Email é normalizado corretamente (login funciona com minúsculas).
  - Após 5 tentativas falhas no login, a 6ª retorna mensagem amigável de rate limit (`Muitas requisições. Tente novamente em alguns instantes.`).

### CT-04 — Sincronização Automática (`localStorage` → Banco de Dados)
- **Pré-condição:** Usuário **deslogado**.
- **Passos:**
  1. Marcar 2 aulas como concluídas no modo anônimo.
  2. Fazer login em uma conta existente (ou criar uma nova).
  3. Abrir `/meu-curso` e a disciplina onde as aulas foram marcadas.
  4. Verificar no DevTools (`Application > Local Storage`) a chave `user-progress`.
  5. *(Opcional)* Conferir na tabela `user_lesson_progress` via `npm run db:studio`.
- **Resultado esperado:**
  - As 2 aulas marcadas offline aparecem concluídas na conta autenticada.
  - O `localStorage` (`user-progress`) é limpo automaticamente após a sincronização bem-sucedida.

### CT-05 — Progresso Autenticado e Consistência
- **Pré-condição:** Usuário **logado**.
- **Passos:**
  1. Marcar e desmarcar aulas na sidebar de uma disciplina.
  2. Verificar na aba `Network` que a mutation `userLessonProgress.toggleLessonProgress` retorna HTTP 200 e não há spam de `/api/auth/get-session`.
  3. Voltar para `/meu-curso/[courseSlug]/etapas/[semesterNumber]` e conferir o card da disciplina.
- **Resultado esperado:**
  - Atualização otimista imediata na UI, refletida no card da etapa e persistida no PostgreSQL.

### CT-06 — Breadcrumbs, Navegação e Tratamento de Rotas Inválidas
- **Passos:**
  1. Na página de uma aula, clicar nos itens do breadcrumb (Home, Nome do Curso, Nome da Disciplina).
  2. Acessar uma URL inexistente (ex.: `/meu-curso/invalido` ou `/meu-curso/ciencia-da-computacao/etapas/999`).
- **Resultado esperado:**
  - Breadcrumb navega corretamente para `/` e para a etapa/disciplina correspondente.
  - Rotas inválidas exibem a página `not-found` sem erro 500.

### CT-07 — Validação Docker (Produção)
- **Passos:**
  1. Validar o build das duas imagens:
     ```bash
     docker build -f Dockerfile.nextjs -t ubl-nextjs:test .
     docker build -f Dockerfile.prisma -t ubl-prisma:test .
     ```
  2. *(Opcional)* Subir a stack completa de produção localmente garantindo que a rede `ubl-network` exista (`docker network create ubl-network`) e testar `docker compose -f docker-compose.prod.yml up -d`.
- **Resultado esperado:**
  - Ambas as imagens constroem sem erros usando Node 24 LTS e `distroless`.

---

## 4. Encerrando o Ambiente Local

```bash
npm run db:down
```
