import { ExternalLink, GitBranch } from "lucide-react";

const GITHUB_REPO_URL = "https://github.com/Universidade-Livre/universidade";

export const BetaBanner = () => {
  return (
    <section
      aria-label="Aviso de versão beta"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-zinc-300">
          <span className="rounded border border-zinc-700 bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-zinc-200">
            Beta
          </span>
          <span>
            <strong className="font-semibold text-zinc-100">
              Projeto em desenvolvimento
            </strong>
            <span className="hidden text-zinc-400 sm:inline">
              {" "}
              — esta plataforma está em fase beta, contribua caso bugs, melhorias ou sugestões.
            </span>
          </span>
        </div>

        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded border border-zinc-700 bg-card px-2.5 py-1 text-xs font-medium text-zinc-100 transition-colors hover:bg-accent"
        >
          <GitBranch className="h-3 w-3 text-ubl-green" />
          <span>Contribua no GitHub</span>
          <ExternalLink className="h-3 w-3 text-zinc-400" />
        </a>
      </div>
    </section>
  );
};

export default BetaBanner;
