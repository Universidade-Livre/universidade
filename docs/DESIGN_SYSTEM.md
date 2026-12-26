# UBL — Design System

Guia enxuto de identidade visual da **Universidade Brasileira Livre (UBL)**.  
**Fontes únicas de verdade** (não duplique valores aqui):
- **Cores, superfícies, bordas e `--header-offset`:** [src/styles/globals.css](../src/styles/globals.css)
- **Primitivos e variantes (`cva`):** `src/shared/components/ui/`
- **Vitrine interativa (apenas dev):** `/design` (`404` em produção)
- **Guardrail automático:** [tests/unit/design-system-boundaries.test.ts](../tests/unit/design-system-boundaries.test.ts)

## 1. Princípios
- **Proporção 90 / 8 / 2:** 90% neutros escuros, 8% variações minerais (`*-text` e `*-surface`), 2% cores oficiais cheias (`ubl-green` / `ubl-blue` no wordmark, filetes e no máximo 1 CTA principal por tela).
- **Sem glows ou blurs decorativos:** profundidade vem de degrau de superfície opaca + borda sutil (`border-border-subtle`).
- **Superfícies opacas sobre o `BackgroundGrid`:** evite `bg-card/50` ou `bg-cor/15 border-cor/30`; prefira `bg-card`, `bg-sidebar` e os tokens `*-surface` opacos sem borda colorida.
- **Evite bordas em cascata** ("borda dentro de borda"). Use `border-0` em elementos internos aninhados.

## 2. Tokens Semânticos (nomes)
- **Superfícies:** `background` → `sidebar` → `card` → `muted` → `popover` → `secondary` → `accent`
- **Bordas:** `border-subtle` (cards/listas) · `border` (divisórias estruturais) · `border-strong` (hover/foco/dashed)
- **Marca:** `ubl-green` / `ubl-green-text` / `ubl-green-surface` · `ubl-blue` / `ubl-blue-text` / `ubl-blue-surface`
- **Feedback:** `warning` / `warning-surface` · `destructive` / `destructive-surface`
- **Texto:** `foreground` · `muted-foreground` (sempre `tabular-nums` em contadores, durações e percentuais)

## 3. Primitivos (`src/shared/components/ui/`)
Consulte as variantes `cva` diretamente no código de cada arquivo:
- **Ações & status:** `Button`, `Badge` (`rounded-md`), `StatusDot` (minimalista — padrão em cards e listas)
- **Estrutura:** `Surface`, `Card`, `StatCard`, `EmptyState`, `PageHeader`, `Separator`
- **Formulários & overlays:** `Input`, `PasswordInput`, `Select`, `Checkbox`, `Label`, `Progress`, `Skeleton`, `Alert`, `Avatar`, `Breadcrumb`, `Dialog`, `DropdownMenu`, `Tooltip`, `ScrollArea`

## 4. Layout & Acessibilidade
- **Containers:** `max-w-7xl mx-auto px-4 sm:px-6` (páginas/navbar/banner), `max-w-5xl` (player), `max-w-prose` (texto corrido).
- **Altura de tela cheia:** use `calc(100dvh - var(--header-offset))` para respeitar `Navbar + BetaBanner` sticky.
- **Acessibilidade & idioma:** contraste WCAG AA (`≥ 4.5:1`), `focus-visible:ring-*`, `aria-pressed` em toggles e microcopy 100% em PT-BR.

## 5. Checklist de PR
- [ ] Apenas tokens semânticos — zero `zinc-*`, `sky-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*` ou hex hardcoded em `className`.
- [ ] Primitivos de `src/shared/components/ui/` reutilizados sem duplicar estilos.
- [ ] Sem glows/blur decorativos, bordas coloridas em cards ou overflow horizontal no mobile.
