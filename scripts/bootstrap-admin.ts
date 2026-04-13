/**
 * @file scripts/bootstrap-admin.ts
 * @description Creates the first `SUPER_ADMIN` from `ADMIN_USERNAME` / `ADMIN_PASSWORD` when the `AdminUser` table is empty.
 *
 * WHY: Login is DB-only; production needs a one-shot bootstrap after `prisma db push`.
 * HOW: `count` → `bcrypt.hash` → `create`.
 *
 * @sideEffects Prisma write
 */

import bcrypt from "bcryptjs";

import { parseServerEnv } from "@/lib/env";
import { prisma } from "@/lib/db/prisma";

async function main(): Promise<void> {
  const env = parseServerEnv(process.env);
  const n = await prisma.adminUser.count();
  if (n > 0) {
    console.log("AdminUser table is not empty — skipping bootstrap.");
    return;
  }
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  await prisma.adminUser.create({
    data: {
      username: env.ADMIN_USERNAME,
      passwordHash,
      role: "SUPER_ADMIN",
      displayName: "Bootstrap Admin",
      isActive: true,
    },
  });
  console.log(`Created SUPER_ADMIN user "${env.ADMIN_USERNAME}".`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
