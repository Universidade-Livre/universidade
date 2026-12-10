import { auth } from "@/server/auth/auth";
import { withRateLimit } from "@/server/security/rate-limit";
import { toNextJsHandler } from "better-auth/next-js";

const RATE_LIMITS = {
  GET: { limit: 80, windowInSeconds: 60 },
  POST: { limit: 12, windowInSeconds: 60 },
} as const;

const authRouteHandlers = toNextJsHandler(auth);

const handleAuthRequest = (request: Request, method: "GET" | "POST"): Promise<Response> =>
  withRateLimit(
    request,
    {
      namespace: `route:api:auth:${method.toLowerCase()}`,
      ...RATE_LIMITS[method],
    },
    () => (method === "GET" ? authRouteHandlers.GET(request) : authRouteHandlers.POST(request)),
  );

export const GET = (request: Request) => handleAuthRequest(request, "GET");
export const POST = (request: Request) => handleAuthRequest(request, "POST");
