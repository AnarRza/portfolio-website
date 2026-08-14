

import "dotenv/config";

import { prisma } from "../lib/db/prisma";

type OldLocalized = { az?: string; en?: string; ru?: string };
type OldStep = {
  icon?: string;
  title?: OldLocalized;
  description?: OldLocalized;
  enabled?: boolean;
  order?: number;
};

const EMOJI_TO_ICON_KEY: Record<string, string> = {
  "🔍": "LuSearch",
  "📋": "LuClipboardList",
  "🚀": "LuRocket",
  "📊": "LuChartBar",
  "🔄": "LuRefreshCw",
};
const FALLBACK_ICON_KEY = "LuSettings";

function iconKeyFor(emoji: string | undefined): string {
  if (!emoji) return FALLBACK_ICON_KEY;
  return EMOJI_TO_ICON_KEY[emoji] ?? FALLBACK_ICON_KEY;
}

async function main() {
  const existingCount = await prisma.processStep.count();
  if (existingCount > 0) {
    console.log("[migrate-process] ProcessStep rows already exist. Migration skipped.");
    return;
  }

  const oldConfig = await prisma.siteConfig.findUnique({
    where: { key: "process.steps" },
  });

  const raw = oldConfig?.value as
    | { steps?: OldStep[]; heading?: OldLocalized; subtitle?: OldLocalized; overline?: OldLocalized }
    | OldStep[]
    | null
    | undefined;

  const oldSteps: OldStep[] = Array.isArray(raw) ? raw : (raw?.steps ?? []);

  if (oldSteps.length === 0) {
    console.log("[migrate-process] No old process.steps data found. Nothing to migrate.");
  } else {
    console.log(`[migrate-process] Found ${oldSteps.length} old steps, mapping to ProcessStep rows...`);
    const mapped = oldSteps.map((s, index) => ({
      titleAz: s.title?.az || `Addım ${index + 1}`,
      titleEn: s.title?.en || null,
      titleRu: s.title?.ru || null,
      descriptionAz: s.description?.az || "",
      descriptionEn: s.description?.en || null,
      descriptionRu: s.description?.ru || null,
      iconKey: iconKeyFor(s.icon),
      isActive: s.enabled !== false,
      order: typeof s.order === "number" ? s.order : index,
    }));
    await prisma.processStep.createMany({ data: mapped });
    console.log(`[migrate-process] Migrated ${mapped.length} process steps.`);
  }

  const oldHeadingCfg = await prisma.siteConfig.findUnique({ where: { key: "process.heading" } });
  const oldSubtitleCfg = await prisma.siteConfig.findUnique({ where: { key: "process.subtitle" } });
  const oldOverlineCfg = await prisma.siteConfig.findUnique({ where: { key: "process.overline" } });
  const oldHeading = (oldHeadingCfg?.value ?? (raw && !Array.isArray(raw) ? raw.heading : undefined)) as
    | OldLocalized
    | undefined;
  const oldSubtitle = (oldSubtitleCfg?.value ?? (raw && !Array.isArray(raw) ? raw.subtitle : undefined)) as
    | OldLocalized
    | undefined;
  const oldOverline = (oldOverlineCfg?.value ?? (raw && !Array.isArray(raw) ? raw.overline : undefined)) as
    | OldLocalized
    | undefined;

  await prisma.processSectionSettings.upsert({
    where: { id: "process_section" },
    update: {},
    create: {
      id: "process_section",
      eyebrowAz: oldOverline?.az || "PROSES",
      eyebrowEn: oldOverline?.en || null,
      eyebrowRu: oldOverline?.ru || null,
      headingAz: oldHeading?.az || "Necə işləyirəm?",
      headingEn: oldHeading?.en || null,
      headingRu: oldHeading?.ru || null,
      subheadingAz: oldSubtitle?.az || null,
      subheadingEn: oldSubtitle?.en || null,
      subheadingRu: oldSubtitle?.ru || null,
      layoutMode: "TIMELINE",
    },
  });

  console.log("[migrate-process] ProcessSectionSettings ready.");
}

main()
  .catch((e) => {
    console.error("[migrate-process] failed", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
