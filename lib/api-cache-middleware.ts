import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { cache } from "./cache-manager";

type Handler = () => Promise<NextResponse>;

export async function withCache(
  request: NextRequest,
  handler: Handler,
  options: { ttl: number }
): Promise<NextResponse> {
  const key = `api:${request.url}`;

  const cached = cache.get(key);
  if (cached) {
    const res = NextResponse.json(cached);
    res.headers.set("X-Cache", "HIT");
    return res;
  }

  const response = await handler();

  if (response.status === 200) {
    try {
      const data = await response.clone().json();
      cache.set(key, data, options.ttl);
    } catch { /* noop */ }
    response.headers.set("X-Cache", "MISS");
  }

  return response;
}
