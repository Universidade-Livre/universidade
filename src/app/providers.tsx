"use client";

import type { AppRouter } from "@/server/trpc/routers/_app";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { authClient } from "@/shared/lib/auth-client";
import { TRPCProvider } from "@/shared/lib/trpc";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { ReactNode, useEffect, useRef, useState } from "react";

export const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState<QueryClient>(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [httpBatchLink({ url: "/api/trpc" })],
    }),
  );

  const { data: session, isPending } = authClient.useSession();
  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const currentUserId = session?.user?.id ?? null;

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (
      previousUserIdRef.current !== undefined &&
      previousUserIdRef.current !== currentUserId
    ) {
      queryClient.clear();
    }

    previousUserIdRef.current = currentUserId;
  }, [currentUserId, isPending, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
      </TRPCProvider>
    </QueryClientProvider>
  );
};

export default Providers;
