import { auth } from "@/server/auth/auth";
import { withRateLimit } from "@/server/security/rate-limit";
import { CACHE_CONTROL } from "@/server/services/cache";
import { toNextJsHandler } from "better-auth/next-js";

const GET_RATE_LIMIT = {
  namespace: "route:api:auth:get",
  limit: 80,
  windowInSeconds: 60,
} as const;

const POST_RATE_LIMIT = {
  namespace: "route:api:auth:post",
  limit: 20,
  windowInSeconds: 60,
} as const;

const ALLOWED_GET_SUFFIX = "/get-session";
const ALLOWED_POST_SUFFIX = "/sign-out";

const authRouteHandlers = toNextJsHandler(auth);

const withNoStoreHeader = (response: Response): Response => {
  const secured = new Response(response.body, response);
  secured.headers.set("Cache-Control", CACHE_CONTROL.privateNoStore);
  return secured;
};

const notFoundResponse = (): Response =>
  new Response(JSON.stringify({ error: "Not Found" }), {
    status: 404,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": CACHE_CONTROL.privateNoStore,
    },
  });

const normalizePathname = (request: Request): string => {
  const pathname = new URL(request.url).pathname;
  return pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
};

const handleAuthRequest = (
  request: Request,
  method: "GET" | "POST",
): Promise<Response> => {
  const pathname = normalizePathname(request);
  const isAllowed =
    method === "GET"
      ? pathname.endsWith(ALLOWED_GET_SUFFIX)
      : pathname.endsWith(ALLOWED_POST_SUFFIX);

  if (!isAllowed) {
    return Promise.resolve(notFoundResponse());
  }

  return withRateLimit(
    request,
    method === "GET" ? GET_RATE_LIMIT : POST_RATE_LIMIT,
    async () =>
      withNoStoreHeader(
        await (method === "GET"
          ? authRouteHandlers.GET(request)
          : authRouteHandlers.POST(request)),
      ),
  );
};

export const GET = (request: Request) => handleAuthRequest(request, "GET");
export const POST = (request: Request) => handleAuthRequest(request, "POST");
