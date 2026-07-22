

import "dotenv/config";

import { prisma } from "../lib/db/prisma";

async function main() {
  const settings = await prisma.trustedSectionSettings.upsert({
    where: { id: "trusted_section" },
    create: { id: "trusted_section" },
    update: {},
  });
  console.log("[seed] TrustedSectionSettings ready:", settings.id);

  const count = await prisma.trustedCompany.count();
  console.log(`[seed] TrustedCompany rows: ${count} (add real logos via /admin/trusted-companies)`);
}

main()
  .catch((e) => {
    console.error("[seed] failed", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
