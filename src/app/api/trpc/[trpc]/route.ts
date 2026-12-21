import { withRateLimit } from "@/server/security/rate-limit";
import { CACHE_CONTROL } from "@/server/services/cache";
import { createTRPCContext } from "@/server/trpc/context";
import { appRouter } from "@/server/trpc/routers/_app";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

const RATE_LIMITS = {
  GET: { limit: 100, windowInSeconds: 60 },
  POST: { limit: 50, windowInSeconds: 60 },
} as const;

const handleTRPCRequest = (req: Request, method: "GET" | "POST"): Promise<Response> =>
  withRateLimit(
    req,
    {
      namespace: `route:api:trpc:${method.toLowerCase()}`,
      ...RATE_LIMITS[method],
    },
    () =>
      fetchRequestHandler({
        endpoint: "/api/trpc",
        req,
        router: appRouter,
        createContext: createTRPCContext,
        responseMeta: () => ({
          headers: new Headers({
            "Cache-Control": CACHE_CONTROL.privateNoStore,
          }),
        }),
      }),
  );

export const GET = (req: Request) => handleTRPCRequest(req, "GET");
export const POST = (req: Request) => handleTRPCRequest(req, "POST");
