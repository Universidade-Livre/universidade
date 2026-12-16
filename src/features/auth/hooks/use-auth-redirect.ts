"use client";

import { authClient } from "@/shared/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useAuthRedirect(redirectTo?: string) {
  const router = useRouter();
  const { refetch } = authClient.useSession();

  useEffect(() => {
    if (!redirectTo) {
      return;
    }

    let cancelled = false;

    const syncSessionAndNavigate = async () => {
      await refetch({ query: { disableCookieCache: true } });
      if (cancelled) {
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    };

    void syncSessionAndNavigate();

    return () => {
      cancelled = true;
    };
  }, [redirectTo, refetch, router]);
}
