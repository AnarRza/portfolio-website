import { prisma } from "../lib/db/prisma";

async function main() {
  console.log("Seeding Stats...");

  // Upsert StatsSection
  await prisma.statsSection.upsert({
    where: { id: "stats_section" },
    update: {},
    create: {
      id: "stats_section",
      isActive: true,
      eyebrowAz: null,
      eyebrowEn: null,
      eyebrowRu: null,
      titleAz: null,
      titleEn: null,
      titleRu: null,
      descriptionAz: null,
      descriptionEn: null,
      descriptionRu: null,
    },
  });

  // Seed items:
  const items = [
    {
      value: 1000,
      suffixAz: "+",
      suffixEn: "+",
      suffixRu: "+",
      labelAz: "Tamamlanan layihə",
      labelEn: "Completed projects",
      labelRu: "Завершённых проектов",
      order: 1,
    },
    {
      value: 4,
      prefixAz: "$",
      prefixEn: "$",
      prefixRu: "$",
      suffixAz: "M+",
      suffixEn: "M+",
      suffixRu: "млн+",
      labelAz: "İdarə edilən büdcə",
      labelEn: "Managed budget",
      labelRu: "Управляемый бюджет",
      order: 2,
    },
    {
      value: 98,
      suffixAz: "%",
      suffixEn: "%",
      suffixRu: "%",
      labelAz: "Müştəri məmnuniyyəti",
      labelEn: "Client satisfaction",
      labelRu: "Удовлетворённость клиентов",
      order: 3,
    },
    {
      value: 12,
      suffixAz: "+",
      suffixEn: "+",
      suffixRu: "+",
      labelAz: "İl təcrübə",
      labelEn: "Years of experience",
      labelRu: "Лет опыта",
      order: 4,
    },
  ];

  for (const item of items) {
    const existing = await prisma.statItem.findFirst({
      where: { labelAz: item.labelAz },
    });
    if (!existing) {
      await prisma.statItem.create({ data: item });
    } else {
        await prisma.statItem.update({
            where: { id: existing.id },
            data: item
        });
    }
  }

  console.log("Stats seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
