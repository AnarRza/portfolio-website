
import { randomBytes, timingSafeEqual } from "crypto";

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");

  if (bufA.length !== bufB.length) {
    const dummy = randomBytes(bufA.length);
    try {
      timingSafeEqual(bufA, dummy);
    } catch {
    }
    return false;
  }

  return timingSafeEqual(bufA, bufB);
}
