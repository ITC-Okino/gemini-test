import { NextResponse } from "next/server";

import { logger } from "@/core/lib/logger";
import { dbHealthCheck } from "@/db/health/db-health-check";

// 'auto' | 'force-dynamic' | 'error' | 'force-static'
export const dynamic = "force-dynamic";

/**
 * health check用。200を返す。
 * DBのヘルスチェックも行う。
 */
export async function GET() {
  try {
    const result = await dbHealthCheck();
    if (result) {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  } catch (e) {
    if (e instanceof Error) {
      logger.error("healthz error", {}, e);
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
