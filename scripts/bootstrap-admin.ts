/**
 * @file scripts/bootstrap-admin.ts
 * @description Seeds admin from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
 *
 * WHY: Login is DB-only (`/api/admin/login`); ENV creds are not checked at login time.
 * HOW:
 * - Default: create `SUPER_ADMIN` only when `AdminUser` count is 0.
 * - `--upsert`: create or update that username (hash from `ADMIN_PASSWORD`), for local recovery.
 *
 * @sideEffects Prisma write
 */

import bcrypt from "bcryptjs";

import { parseServerEnv } from "@/lib/env";
import { prisma } from "@/lib/db/prisma";

const BCRYPT_ROUNDS = 12;

async function main(): Promise<void> {
  const env = parseServerEnv(process.env);
  const upsert = process.argv.includes("--upsert");
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, BCRYPT_ROUNDS);

  if (upsert) {
    await prisma.adminUser.upsert({
      where: { username: env.ADMIN_USERNAME },
      create: {
        username: env.ADMIN_USERNAME,
        passwordHash,
        role: "SUPER_ADMIN",
        displayName: "Bootstrap Admin",
        isActive: true,
      },
      update: {
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log(
      `Upserted SUPER_ADMIN "${env.ADMIN_USERNAME}" (password from ADMIN_PASSWORD).`,
    );
    return;
  }

  const n = await prisma.adminUser.count();
  if (n > 0) {
    console.log(
      "AdminUser table is not empty — skipping bootstrap. Use --upsert to reset/create from ENV.",
    );
    return;
  }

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
