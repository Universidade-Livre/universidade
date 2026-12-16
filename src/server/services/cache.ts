import "server-only";

import { env } from "@/shared/lib/env";
import { unstable_cache } from "next/cache";
import { cache } from "react";

export const createCachedQuery = <TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: { revalidate: number | false; tags: string[] },
): ((...args: TArgs) => Promise<TResult>) => {
  if (env.NODE_ENV === "development") {
    return cache(fn);
  }

  return cache(unstable_cache(fn, keyParts, options));
};
