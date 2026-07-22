import "dotenv/config";
import { prisma } from "../lib/db/prisma";

async function main() {
  const existingCount = await prisma.service.count();
  if (existingCount > 0) {
    console.log("[seed] Services already exist. Migration skipped.");
    return;
  }

  // Fetch old data
  const oldDataRaw = await prisma.siteConfig.findUnique({
    where: { key: "skills.items" },
  });

  let oldSkills: any[] = [];
  if (oldDataRaw && oldDataRaw.value && Array.isArray((oldDataRaw.value as any).skills)) {
    oldSkills = (oldDataRaw.value as any).skills;
  }

  if (oldSkills.length === 0) {
    console.log("[seed] No old skills data found. Falling back to defaults...");
    const defaultData = [
      {
        titleAz: "Veb Saytların Hazırlanması",
        titleEn: "Web Development",
        titleRu: "Создание Веб-Сайтов",
        descriptionAz: "Biznesiniz üçün sürətli, təhlükəsiz və SEO-dostu veb saytlar yaradırıq.",
        descriptionEn: "We build fast, secure, and SEO-friendly websites for your business.",
        descriptionRu: "Мы создаем быстрые, безопасные и SEO-дружественные сайты для вашего бизнеса.",
        iconKey: "LuCode",
        iconAccent: "primary",
        order: 0,
      },
      {
        titleAz: "UI/UX Dizayn",
        titleEn: "UI/UX Design",
        titleRu: "UI/UX Дизайн",
        descriptionAz: "İstifadəçi təcrübəsini üstün tutan müasir və estetik dizayn həlləri təklif edirik.",
        descriptionEn: "We offer modern and aesthetic design solutions that prioritize user experience.",
        descriptionRu: "Мы предлагаем современные и эстетичные решения в дизайне с акцентом на пользовательский опыт.",
        iconKey: "LuPenTool",
        iconAccent: "neutral",
        order: 1,
      },
    ];
    await prisma.service.createMany({ data: defaultData });
  } else {
    console.log(`[seed] Found ${oldSkills.length} old skills, mapping to services...`);
    const mappedServices = oldSkills.map((s, index) => {
      return {
        titleAz: s.title?.az || "Başlıq yoxdur",
        titleEn: s.title?.en || null,
        titleRu: s.title?.ru || null,
        descriptionAz: s.description?.az || "Təsvir yoxdur",
        descriptionEn: s.description?.en || null,
        descriptionRu: s.description?.ru || null,
        iconKey: "LuCheckCircle", 
        iconAccent: s.featured ? "primary" : "neutral",
        badgeLabelAz: s.badge?.az || null,
        badgeLabelEn: s.badge?.en || null,
        badgeLabelRu: s.badge?.ru || null,
        isFeatured: s.featured || false,
        isActive: s.enabled !== false,
        order: typeof s.order === 'number' ? s.order : index,
      };
    });

    await prisma.service.createMany({ data: mappedServices });
  }

  // Settings
  await prisma.servicesSectionSettings.upsert({
    where: { id: "services_section" },
    update: {},
    create: {
      id: "services_section",
      eyebrowAz: "XİDMƏTLƏR",
      headingAz: "Nə edə bilərəm?",
    },
  });

  console.log(`[seed] Migrated services successfully.`);
}

main()
  .catch((e) => {
    console.error("[seed] failed", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
