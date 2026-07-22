import 'dotenv/config';
import { prisma } from '../lib/db/prisma';

async function main() {
  const cta = await prisma.siteConfig.findUnique({ where: { key: 'hero.cta' } });
  console.log("Current CTA in DB:", JSON.stringify(cta?.value, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
