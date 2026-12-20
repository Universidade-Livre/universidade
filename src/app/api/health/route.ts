import { pgPool } from "@/server/db/client";
import { CACHE_CONTROL } from "@/server/services/cache";
import { connection, NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": CACHE_CONTROL.noStore } as const;

export const GET = async () => {
  await connection();

  try {
    await pgPool.query("SELECT 1");
    return NextResponse.json(
      {
        status: "ok",
        database: "up",
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "down",
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
};
