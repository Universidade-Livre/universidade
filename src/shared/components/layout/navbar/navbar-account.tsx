"use client";

import useUserLessonProgressStore from "@/features/progress/stores/user-lesson-progress-store";
import UserAvatar from "@/shared/components/common/user/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, CircleUserRound, Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

export function NavbarAccount() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();
  const [isLoggingOut, startLogoutTransition] = useTransition();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = useCallback(() => {
    if (isLoggingOut) {
      return;
    }

    setLogoutError(null);
    startLogoutTransition(async () => {
      try {
        const result = await authClient.signOut();
        if (result?.error) {
          setLogoutError("Não foi possível sair. Tente novamente.");
          return;
        }

        useUserLessonProgressStore.getState().clearProgress();
        await queryClient.cancelQueries();
        queryClient.clear();
        router.replace(routes.home());
        router.refresh();
      } catch {
        setLogoutError("Não foi possível sair. Tente novamente.");
      }
    });
  }, [isLoggingOut, queryClient, router]);

  if (isPending) {
    return (
      <Skeleton className="h-8 w-8 rounded-full bg-secondary sm:w-28" />
    );
  }

  const user = session?.user ?? null;
  if (!user) {
    return (
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          href={routes.signUp()}
          className="hidden whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
        >
          Criar conta
        </Link>
        <Link
          href={routes.login()}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-ubl-blue/50  px-2.5 text-xs font-medium transition-colors hover:bg-ubl-blue/25 sm:px-3.5 sm:text-sm"
        >
          <CircleUserRound aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Fazer login</span>
          <span className="sm:hidden">Entrar</span>
        </Link>
      </div>
    );
  }

  const name = user.name?.trim() || "Estudante";
  const email = user.email?.trim() || "";

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Menu da conta de ${name}`}
            className="flex min-w-0 cursor-pointer items-center gap-2 rounded-full py-0.5 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserAvatar src={user.image ?? undefined} alt={name} />
            <span className="hidden max-w-28 truncate text-sm font-medium text-foreground sm:inline md:max-w-32 lg:max-w-44">
              {name}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block"
            />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="space-y-0.5 py-2">
            <p className="truncate text-sm font-medium text-foreground">
              {name}
            </p>
            {email && (
              <p className="truncate text-xs font-normal text-muted-foreground">
                {email}
              </p>
            )}
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          {logoutError && (
            <p
              role="alert"
              className="px-2 py-1.5 text-xs text-destructive"
            >
              {logoutError}
            </p>
          )}

          <DropdownMenuItem
            disabled={isLoggingOut}
            onSelect={handleLogout}
            className="flex cursor-pointer items-center gap-2 text-sm"
          >
            {isLoggingOut ? (
              <>
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                <span>Saindo...</span>
              </>
            ) : (
              <>
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>Sair</span>
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
