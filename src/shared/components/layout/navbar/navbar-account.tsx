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
    return <Skeleton className="h-8 w-28 rounded-full bg-zinc-800" />;
  }

  const user = session?.user ?? null;
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href={routes.signUp()}
          className="hidden text-sm text-zinc-300 transition hover:text-zinc-100 sm:inline-flex"
        >
          Criar conta
        </Link>
        <Link
          href={routes.login()}
          className="inline-flex items-center gap-2 rounded-full border border-blue-400/60 bg-blue-400/10 px-3.5 py-1.5 text-sm font-medium text-blue-400 transition hover:bg-blue-400/20"
        >
          <CircleUserRound aria-hidden="true" className="h-4 w-4" />
          <span>Fazer login</span>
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
          className="flex cursor-pointer items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60"
        >
          <UserAvatar src={user.image ?? undefined} alt={name} />
          <p className="truncate text-sm font-medium text-zinc-100">{name}</p>

          <ChevronDown aria-hidden="true" className="h-4 w-4 text-zinc-400" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-0.5 py-2">
          <p className="truncate text-sm font-medium text-zinc-100">{name}</p>
          {email && (
            <p className="truncate text-xs font-normal text-zinc-400">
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
