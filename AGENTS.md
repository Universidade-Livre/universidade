<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:ubl-design-system -->

## Design System (UBL)

Antes de criar ou alterar UI, consulte [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) e, em desenvolvimento, a vitrine interativa em `/design` (retorna `404` em produção).

- Use tokens semânticos opacos (`background`, `sidebar`, `card`, `muted`, `secondary`, `accent`, `border-subtle`, `border`, `border-strong`, `ubl-green`, `ubl-blue`, `ubl-blue-text`).
- **Proibido** (verificado em `tests/unit/design-system-boundaries.test.ts`): `zinc-*`, `sky-*`, `slate-*`, `gray-*`, `neutral-*`, `stone-*` e hex hardcoded em `className`.
- Reutilize primitivos com `cva` de `src/shared/components/ui/`: `Surface`, `Card`, `Button` (`brand`, `brand-blue`, `success-subtle`), `Badge` (`rounded-md`), `StatusDot` (minimalista), `StatCard`, `EmptyState`, `PageHeader`.
- Evite bordas em cascata ("borda dentro de borda") e fundos translúcidos sobre o `BackgroundGrid`; use `tabular-nums` em contadores, durações e percentuais.
- **Renderização condicional em JSX:** prefira `condicao && (<Elemento />)` (garantindo expressão booleana quando houver números, ex.: `count > 0 && (...)`) em vez de ternário com `null` (`condicao ? <Elemento /> : null`).

<!-- END:ubl-design-system -->
