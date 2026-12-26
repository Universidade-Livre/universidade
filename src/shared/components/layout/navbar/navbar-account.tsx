"use client";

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
import { ChevronDown, CircleUserRound, Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function NavbarAccount() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isLoggingOut, startLogoutTransition] = useTransition();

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

  const handleLogout = () => {
    if (isLoggingOut) {
      return;
    }

    startLogoutTransition(async () => {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.replace(routes.home());
            router.refresh();
          },
        },
      });
    });
  };

  return (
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
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {email && (
            <p className="truncate text-xs font-normal text-muted-foreground">
              {email}
            </p>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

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
  );
}
