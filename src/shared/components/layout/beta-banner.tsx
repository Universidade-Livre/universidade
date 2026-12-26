import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { ExternalLink, GitBranch } from "lucide-react";

const GITHUB_REPO_URL = "https://github.com/Universidade-Livre/universidade";

export const BetaBanner = () => {
  return (
    <section
      aria-label="Aviso de versão beta"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-foreground/85">
          <Badge variant="warning" className="px-1.5 py-0 text-[11px]">
            Beta
          </Badge>
          <span>
            <strong className="font-semibold text-foreground">
              Projeto em desenvolvimento
            </strong>
            <span className="hidden text-muted-foreground sm:inline">
              {" "}
              — esta plataforma está em fase beta. Contribua caso encontre bugs
              ou tenha sugestões.
            </span>
          </span>
        </div>

        <Button asChild variant="outline" size="xs" className="bg-card">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitBranch
              aria-hidden="true"
              className="h-3 w-3 text-ubl-green-text"
            />
            <span>Contribua no GitHub</span>
            <ExternalLink
              aria-hidden="true"
              className="h-3 w-3 text-muted-foreground"
            />
          </a>
        </Button>
      </div>
    </section>
  );
};

export default BetaBanner;
