import { pgPool } from "@/server/db/client";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export const GET = async () => {
  try {
    await pgPool.query("SELECT 1");
    return NextResponse.json(
      {
        status: "ok",
        database: "up",
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "down",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
};
