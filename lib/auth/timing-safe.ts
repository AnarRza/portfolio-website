// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: String comparison with `===` can leak length/timing hints to attackers guessing passwords byte-by-byte.
// ⚡ WHY THIS APPROACH: `crypto.timingSafeEqual` on equal-length buffers after normalizing length checks.
// 🔄 ALTERNATIVES: bcrypt for passwords (best for user passwords; here we compare env-held secrets with constant-time `===` still weak for variable length without this helper).
// ⚠️  TRADEOFFS: We still do early return on length mismatch after a dummy comparison to reduce timing leaks from branch alone.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { randomBytes, timingSafeEqual } from "crypto";

/**
 * @description Compares two UTF-8 strings in constant time when lengths match; otherwise performs a dummy comparison to reduce timing side channels.
 * @security Mitigates basic timing attacks against secret string comparison (e.g. admin password from env).
 * @throws {Error} Never — returns boolean.
 */
export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");

  if (bufA.length !== bufB.length) {
    const dummy = randomBytes(bufA.length);
    try {
      timingSafeEqual(bufA, dummy);
    } catch {
      /* lengths differ — timingSafeEqual throws; ignore */
    }
    return false;
  }

  return timingSafeEqual(bufA, bufB);
}
