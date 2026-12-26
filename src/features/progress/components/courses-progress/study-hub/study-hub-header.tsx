"use client";

import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import { Info } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

export const StudyHubHeader = memo(() => {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const userName = session?.user?.name?.trim() ?? null;
  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {isAuthenticated && userName
            ? `Área de estudos de ${userName}`
            : "Sua área de estudos"}
        </h1>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
          Escolha uma trilha de formação, acompanhe seu progresso por etapa e retome suas videoaulas.
        </p>
      </div>

      {!isSessionPending && !isAuthenticated ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-card px-4 py-2.5 text-xs text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 text-ubl-blue-text" />
          <span>Progresso salvo localmente neste navegador.</span>
          <Link
            href={routes.login()}
            className="font-semibold text-ubl-blue-text transition-colors hover:underline"
          >
            Entrar para sincronizar
          </Link>
        </div>
      ) : null}
    </header>
  );
});
