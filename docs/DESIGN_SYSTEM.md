# UBL — Design System (Proposta v1)

Guia curto de identidade visual da **Universidade Brasileira Livre (UBL)**. A referência visual interativa fica em **`/design`** (disponível apenas em `NODE_ENV=development`; retorna `404` em produção).

## 1. Direção Estética
- **Conceito:** *Estúdio acadêmico aberto* — sobriedade editorial, alto contraste para longas sessões de estudo em modo escuro, clareza estrutural acima de enfeites.
- **Regras gerais:**
  - Sem glows, halos coloridos ou `backdrop-blur` decorativo.
  - Profundidade por **degrau de superfície + borda fina de 1px** (`border-border`), nunca por sombras pesadas em cards.
  - Movimento discreto e apenas em resposta a ações do usuário (`150ms ease-out`). Respeitar `prefers-reduced-motion`.

## 2. Cores Oficiais e Tokens Semânticos
Definidos em `src/styles/globals.css` (`@theme inline`).

| Papel | Token / Classe Tailwind | Referência | Uso |
| :--- | :--- | :--- | :--- |
| Verde UBL (marca) | `ubl-green` (`--color-ubl-green`) | `#29AD7A` / `oklch(0.611 0.118 162.5)` | Progresso concluído, Ciência da Computação, comunidade/open-source |
| Azul UBL (marca) | `ubl-blue` (`--color-ubl-blue`) | `#406FB5` / `oklch(0.479 0.108 257.9)` | Matemática, botões azuis, barras e acentos |
| Azul UBL texto | `ubl-blue-text` (`--color-ubl-blue-text`) | `oklch(0.69 0.082 257.9)` | Mesmo matiz do Azul UBL, mais sóbrio para leitura/dots no escuro (sem `sky-*`) |
| Canvas (Nível 0) | `bg-background` | `oklch(0.125 0 0)` (~`#080808`) | Fundo geral da página e beta banner |
| Sidebar (Nível 1) | `bg-sidebar` | `oklch(0.155 0 0)` (~`#0e0e0e`) | Barras laterais fixas do workspace e playlist |
| Superfície Card (Nível 2) | `bg-card` | `oklch(0.175 0 0)` (~`#121212`) | Navbar, cards principais e painéis (**sempre opaco**) |
| Superfície Muted (Nível 3) | `bg-muted` | `oklch(0.22 0 0)` (~`#1b1b1b`) | Blocos internos, skeletons e fundos discretos |
| Superfície Secondary (Nível 4) | `bg-secondary` | `oklch(0.265 0 0)` (~`#252525`) | Tabs selecionadas, badges sutis, controles |
| Hover / Destaque (Nível 5) | `bg-accent` | `oklch(0.32 0 0)` (~`#323232`) | Hover de menus, itens e botões ghost |
| Borda sutil | `border-border-subtle` | `oklch(1 0 0 / 5%)` | Contorno leve em cards e linhas de lista |
| Borda padrão | `border-border` | `oklch(1 0 0 / 9%)` | Divisórias estruturais (navbar, sidebar, separadores) |
| Borda destaque | `border-border-strong` | `oklch(1 0 0 / 16%)` | Hover, foco ativo e `dashed` de empty states |
| Texto primário | `text-foreground` | `oklch(0.985 0 0)` | Títulos e leitura principal |
| Texto secundário | `text-muted-foreground` | `oklch(0.73 0 0)` | Metadados, subtítulos e placeholders |
| Erro / Destrutivo | `destructive` | `oklch(0.704 0.191 22.216)` | Erros e ações destrutivas |
| Atenção / Beta | `amber-400` | `#D99A26` | Avisos de beta e alertas de bloqueio de vídeo |

> **Regra de bordas:** evite bordas em cascata ("borda dentro de borda"). Use `border-0` (apenas degrau de fundo) em métricas, ícones internos e blocos aninhados; `border-border-subtle` (5%) em cards e listas; `border-border` (9%) em divisórias estruturais; `border-border-strong` (16%) apenas em hover/foco/dashed.
>
> **Regra de opacidade:** como o `BackgroundGrid` é fixo no canvas fora do workspace, **todo container com texto deve ter fundo opaco** (`bg-card`, `bg-muted`, `bg-background`). Nunca use `bg-card/50` ou `bg-ubl-green/5` direto sobre o grid.
>
> **Evitar:** paletas neutras concorrentes (`gray-*`, `slate-*`, `neutral-*`, `stone-*`) e cores hexadecimais hardcoded em `className` (ex.: `bg-[#131720]`).

## 3. Tipografia
Fontes carregadas em `src/app/layout.tsx`:
- **Títulos e UI (`font-sans`):** `Exo 2`
- **Números/metadados (`tabular-nums`):** usar sempre `tabular-nums` em contadores de aula, duração e porcentagem.
- **Comprimento de linha:** textos corridos com no máximo `max-w-prose` (~65–75 caracteres).

| Papel | Classes base |
| :--- | :--- |
| Display / Hero | `text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight` |
| Título de página (`h1`) | `text-2xl sm:text-3xl font-bold tracking-tight` |
| Título de seção (`h2`) | `text-xl sm:text-2xl font-semibold tracking-tight` |
| Título de card (`h3`) | `text-base sm:text-lg font-semibold leading-snug` |
| Corpo | `text-sm leading-relaxed text-foreground` |
| Metadado | `text-xs text-muted-foreground tabular-nums` |

> **Ponto em revisão:** hoje `--font-mono` aponta para `--font-roboto` (uma fonte sans-serif). Avaliar em `/design` a adoção de uma fonte monoespaçada real (ex.: `JetBrains Mono`) para código/IDs ou mover `Roboto` para corpo.

## 4. Geometria, Espaçamento e Containers
- **Raios por hierarquia:**
  - `rounded-sm` / `rounded`: tags micro (`Beta`), inline code
  - `rounded-md`: botões, inputs, selects, linhas de aula
  - `rounded-lg`: alertas, painéis internos, dialogs (`--radius`)
  - `rounded-xl`: cards primários e tiles de disciplina
  - `rounded-2xl`: containers de curso / banners de destaque
  - `rounded-full`: avatares, badges pill, barra de progresso
- **Larguras padrão:**
  - Página / Navbar / Banner: `max-w-7xl mx-auto px-4 sm:px-6`
  - Player de aula / leitura focada: `max-w-5xl mx-auto px-4 sm:px-6`
  - Prosa longa / formulários: `max-w-prose` ou `max-w-md`

## 5. Primitivos e Variantes Oficiais (`src/shared/components/ui/`)
Sempre reutilize os primitivos com `cva` abaixo antes de escrever classes manuais:

| Componente | Arquivo | Variantes / Props principais |
| :--- | :--- | :--- |
| **`Button`** | `button.tsx` | `variant`: `default`, `brand`, `brand-blue`, `success-subtle`, `secondary`, `outline`, `ghost`, `destructive`, `link` · `size`: `xs`, `sm`, `default`, `lg`, `icon*` |
| **`Badge`** | `badge.tsx` | `variant`: `default`, `secondary`, `outline`, `success`, `info`, `warning`, `destructive`, `ghost`, `link` (`rounded-md`, sem borda colorida) |
| **`StatusDot`** | `badge.tsx` | `tone`: `neutral`, `success`, `info`, `warning`, `destructive` (padrão minimalista: bolinha + texto neutro) |
| **`Surface`** | `surface.tsx` | `elevation`: `canvas`, `sidebar`, `card`, `muted`, `secondary` · `border`: `none`, `subtle`, `default`, `strong`, `dashed` · `radius`: `none`, `md`, `lg`, `xl`, `2xl` · `padding`: `none`, `sm`, `md`, `lg` · `interactive` |
| **`Card`** | `card.tsx` | `variant`: `default` (`border-border-subtle`), `flat`, `muted`, `outlined`, `dashed` |
| **`StatCard`** | `stat-card.tsx` | `label`, `value`, `hint?`, `tone`: `default`, `success`, `info` (sem borda, `tabular-nums`) |
| **`EmptyState`** | `empty-state.tsx` | `icon?`, `title`, `description?`, `action?` (`border-dashed border-border-strong bg-card`) |
| **`PageHeader`** | `page-header.tsx` | `title`, `description?`, `actions?`, `bordered?` (alinhamento à esquerda) |

Outros primitivos base disponíveis: `Input`, `PasswordInput`, `Select`, `Checkbox`, `Label`, `Progress`, `Skeleton`, `Alert`, `Avatar`, `Breadcrumb`, `Dialog`, `DropdownMenu`, `Tooltip`, `Separator`, `ScrollArea`.

- **Layout fixo:** `Navbar` (`h-14 border-b border-border bg-card`) + `BetaBanner` (`border-b border-border bg-background`) dentro do wrapper `sticky top-0 z-40`.
- **Botão de conclusão de aula:** `variant="success-subtle"` quando concluída.
- **Guardrail automático:** `tests/unit/design-system-boundaries.test.ts` bloqueia `zinc-*`, `sky-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*` e hex hardcoded em `className` (`0` ocorrências de `zinc-*` permitidas).

## 6. Checklist para PRs (Humanos e Agentes)
- [ ] Apenas tokens semânticos (`background`, `card`, `secondary`, `muted`, `border`, `ubl-green`, `ubl-blue`); zero `gray-*`/`slate-*` ou hex hardcoded.
- [ ] Primitivos de `src/shared/components/ui/` reutilizados sem duplicar estilos.
- [ ] Sem glows/blur decorativos desnecessários; foco visível por teclado (`focus-visible:ring-*`).
- [ ] Testado em desktop e mobile, sem overflow horizontal.
