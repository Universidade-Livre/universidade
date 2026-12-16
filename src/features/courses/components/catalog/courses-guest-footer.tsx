"use client";

import { Button } from "@/shared/components/ui/button";
import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import Link from "next/link";

export const CoursesGuestFooter = () => {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || session?.user) {
    return null;
  }

  return (
    <footer className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-6 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-zinc-100">
          Progresso salvo automaticamente
        </h2>
        <p className="text-sm text-zinc-400">
          Suas aulas concluídas ficam salvas neste navegador e são sincronizadas
          quando você cria uma conta gratuita.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <Button
          asChild
          variant="outline"
          className="border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:bg-zinc-800"
        >
          <Link href={routes.login()}>Entrar</Link>
        </Button>
        <Button
          asChild
          className="bg-zinc-100 text-zinc-950 hover:bg-zinc-200"
        >
          <Link href={routes.signUp()}>Criar conta gratuita</Link>
        </Button>
      </div>
    </footer>
  );
};

export default CoursesGuestFooter;
