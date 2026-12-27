import "server-only";

import { getServerSession } from "@/server/auth/auth";

export async function createTRPCContext() {
  const session = await getServerSession();

  return {
    session,
  };
}

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;
