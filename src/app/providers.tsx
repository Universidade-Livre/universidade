"use client";

import useUserLessonProgressStore from "@/features/progress/stores/user-lesson-progress-store";
import type { AppRouter } from "@/server/trpc/routers/_app";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { authClient } from "@/shared/lib/auth-client";
import { TRPCProvider } from "@/shared/lib/trpc";
import {
  environmentManager,
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink, routerType } from "@trpc/client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

const makeQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (environmentManager.isServer()) {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    return "";
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return `http://localhost:${process.env.PORT ?? 3000}`;
};

function AuthCacheSync() {
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();

  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const currentUserId = session?.user?.id ?? null;

  useEffect(() => {
    if (isPending) return;

    const previousUserId = previousUserIdRef.current;
    if (previousUserId !== undefined && previousUserId !== currentUserId) {
      if (previousUserId !== null) {
        useUserLessonProgressStore.getState().clearProgress();
      }
      void queryClient.cancelQueries().then(() => {
        queryClient.clear();
      });
    }

    previousUserIdRef.current = currentUserId;
  }, [currentUserId, isPending, queryClient]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  const [trpcClient] = useState(() =>
    createTRPCClient({
      router: routerType<AppRouter>(),
      links: [
        httpBatchLink({
          url: `${getBaseUrl()}/api/trpc`,
        }),
      ],
    }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <AuthCacheSync />
        <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
      </TRPCProvider>
    </QueryClientProvider>
  );
}

export default Providers;
