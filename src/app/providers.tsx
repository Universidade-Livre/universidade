"use client";

import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { authClient } from "@/shared/lib/auth-client";
import { trpc } from "@/shared/lib/trpc";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { ReactNode, useEffect, useRef, useState } from "react";

export const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState<QueryClient>(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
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
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
      </QueryClientProvider>
    </trpc.Provider>
  );
};

export default Providers;
