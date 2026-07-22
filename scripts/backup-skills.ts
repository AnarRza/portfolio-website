import "dotenv/config";
import { prisma } from "../lib/db/prisma";
import fs from "fs";

async function run() {
  const c = await prisma.siteConfig.findUnique({ where: { key: "skills.items" }});
  fs.writeFileSync("skills_backup.json", JSON.stringify(c, null, 2));
  console.log("Backup saved to skills_backup.json");
  await prisma.$disconnect();
}
run();
