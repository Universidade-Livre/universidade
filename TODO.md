# Roadmap — Plataforma UBL

## Concluído
- [x] Banco de dados PostgreSQL + Prisma (`Course`, `Semester`, `Subject`, `SubjectPrerequisite`, `SubjectBook`, `Lesson`, `UserLessonProgress`)
- [x] Sistema de Autenticação (`Better Auth` com login, cadastro, logout e rate limiting)
- [x] Persistência de progresso no DB + fallback offline em `localStorage` com sincronização automática ao autenticar
- [x] Página de Visualização do Curso (`/grade-curricular/[courseSlug]`) com grafo interativo de pré-requisitos
- [x] Cursos iniciais disponíveis: Ciência da Computação e Matemática
- [x] Endpoint de observabilidade `/api/health` (verificação de conexão com PostgreSQL)

## Próximos Passos
- [ ] **Painel de Estatísticas do Estudante**: horas estudadas (`durationSeconds`), progresso geral por curso e etapa
- [X] **Fluxo Contínuo no Player**: botões de Aula Anterior / Próxima Aula e "Concluir e avançar"
- [ ] **Busca Global (`Ctrl+K`)**: pesquisa rápida de disciplinas, livros e aulas
- [ ] **Recuperação de Senha e Verificação de Email**: fluxo completo usando a tabela `Verification`
- [ ] **Quiz por Aula**: perguntas rápidas de fixação ao final de cada aula (`/aulas/[lessonNumber]`) para validar o aprendizado antes/depois de concluir
- [ ] **Flashcards com Revisão Espaçada**: cartões de conceitos/fórmulas por disciplina com progresso em `localStorage` (visitante) e Postgres (logado)
- [ ] **Roadmaps e Trilhas por Objetivo**: sequências temáticas (ex.: *Fundamentos de CS*, *Backend & Sistemas*, *Dados & IA*) reutilizando as disciplinas existentes
