import { NextRequest, NextResponse } from "next/server";
import { provider } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const poolId = request.nextUrl.searchParams.get("pool");
  const entries = await provider.getRanking(poolId || null);
  return NextResponse.json({ entries });
}
