"use client";

import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import { sanitizeInternalRedirect } from "@/shared/schemas/auth.schema";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useAuthRedirect(redirectTo?: string) {
  const router = useRouter();
  const { refetch } = authClient.useSession();

  useEffect(() => {
    if (!redirectTo) {
      return;
    }

    const safeDestination =
      sanitizeInternalRedirect(redirectTo) ?? routes.home();
    let cancelled = false;

    const syncSessionAndNavigate = async () => {
      try {
        await refetch({ query: { disableCookieCache: true } });
      } catch {
        // Proceed to navigate so transient refetch failures never lock the form.
      } finally {
        if (!cancelled) {
          router.replace(safeDestination);
          router.refresh();
        }
      }
    };

    void syncSessionAndNavigate();

    return () => {
      cancelled = true;
    };
  }, [redirectTo, refetch, router]);
}
