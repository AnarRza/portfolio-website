

import "dotenv/config";
import { createHash } from "crypto";
import { readFileSync, existsSync } from "fs";
import path from "path";

import type { Prisma, SubmissionStatus } from "@prisma/client";

import { prisma } from "../lib/db/prisma";
import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_FAQ_SUBTITLE,
  DEFAULT_FAQ_TITLE,
  DEFAULT_METRICS_HOME,
  DEFAULT_NEWSLETTER_POPUP,
  DEFAULT_PRICING,
  DEFAULT_PROCESS,
  DEFAULT_SOCIAL_PROOF,
} from "../lib/marketing/default-home-data";

const DATA_DIR = path.join(process.cwd(), "data");

function log(step: string, detail?: string) {
  const msg = detail ? `[migrate] ${step} — ${detail}` : `[migrate] ${step}`;
  console.log(msg);
}

function readJsonIfPresent<T>(name: string): T | null {
  const fp = path.join(DATA_DIR, name);
  if (!existsSync(fp)) {
    return null;
  }
  try {
    const raw = readFileSync(fp, "utf8");
    return JSON.parse(raw) as T;
  } catch (e) {
    log(`error ${name}`, e instanceof Error ? e.message : String(e));
    return null;
  }
}

function readJsonFile<T>(name: string): T | null {
  const fp = path.join(DATA_DIR, name);
  if (!existsSync(fp)) {
    log(`skip ${name}`, "file not found");
    return null;
  }
  try {
    const raw = readFileSync(fp, "utf8");
    return JSON.parse(raw) as T;
  } catch (e) {
    log(`error ${name}`, e instanceof Error ? e.message : String(e));
    return null;
  }
}

async function upsertSiteConfigRow(
  key: string,
  value: Prisma.InputJsonValue,
  group: string,
  label: string,
): Promise<void> {
  await prisma.siteConfig.upsert({
    where: { key },
    create: {
      key,
      value,
      group,
      label,
      type: "json",
    },
    update: { value },
  });
}

/** Create row only if missing — preserves admin edits. */
async function ensureSiteConfigIfMissing(
  key: string,
  value: Prisma.InputJsonValue,
  group: string,
  label: string,
): Promise<void> {
  const row = await prisma.siteConfig.findUnique({ where: { key } });
  if (!row) {
    await prisma.siteConfig.create({
      data: { key, value, group, label, type: "json" },
    });
    log(`seed SiteConfig`, key);
  }
}

async function migrateDefaultMarketingSiteConfig() {
  await ensureSiteConfigIfMissing(
    "social_proof",
    DEFAULT_SOCIAL_PROOF as unknown as Prisma.InputJsonValue,
    "social_proof",
    "Social proof bar",
  );
  await ensureSiteConfigIfMissing(
    "metrics.counters",
    {
      items: DEFAULT_METRICS_HOME.items,
    } as unknown as Prisma.InputJsonValue,
    "metrics",
    "Metrics counters",
  );
  await ensureSiteConfigIfMissing(
    "process.steps",
    DEFAULT_PROCESS as unknown as Prisma.InputJsonValue,
    "process",
    "Process steps",
  );
  await ensureSiteConfigIfMissing(
    "pricing.tiers",
    {
      tiers: DEFAULT_PRICING.tiers,
      yearlyDiscount: DEFAULT_PRICING.yearlyDiscount,
      currency: DEFAULT_PRICING.currency,
    } as unknown as Prisma.InputJsonValue,
    "pricing",
    "Pricing tiers",
  );
  await ensureSiteConfigIfMissing(
    "case_studies",
    DEFAULT_CASE_STUDIES as unknown as Prisma.InputJsonValue,
    "case_studies",
    "Case studies",
  );
  await ensureSiteConfigIfMissing(
    "newsletter.popup",
    DEFAULT_NEWSLETTER_POPUP as unknown as Prisma.InputJsonValue,
    "newsletter",
    "Newsletter popup",
  );
  await ensureSiteConfigIfMissing(
    "faq.title",
    DEFAULT_FAQ_TITLE as unknown as Prisma.InputJsonValue,
    "faq",
    "FAQ title",
  );
  await ensureSiteConfigIfMissing(
    "faq.subtitle",
    DEFAULT_FAQ_SUBTITLE as unknown as Prisma.InputJsonValue,
    "faq",
    "FAQ subtitle",
  );
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

function pickSlug(raw: unknown): string | null {
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  const o = asRecord(raw);
  if (!o) return null;
  const s = (o.en ?? o.az ?? o.ru) as unknown;
  return typeof s === "string" && s.trim() ? s.trim() : null;
}

function parseDate(v: unknown): Date | null {
  if (typeof v !== "string" || !v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function hashContactIp(ip: string): string {
  const pepper =
    process.env.CONTACT_IP_HASH_SECRET ??
    process.env.AUDIT_LOG_PEPPER ??
    "dev-only-pepper";
  return createHash("sha256").update(`${ip}|${pepper}`).digest("hex");
}

function mapContactStatus(raw: unknown): SubmissionStatus {
  if (typeof raw !== "string") return "NEW";
  const key = raw.toLowerCase();
  const map: Record<string, SubmissionStatus> = {
    pending: "NEW",
    new: "NEW",
    contacted: "CONTACTED",
    qualified: "QUALIFIED",
    closed: "CLOSED",
    spam: "SPAM",
  };
  return map[key] ?? "NEW";
}

function normalizeBlogPost(raw: unknown) {
  const o = asRecord(raw);
  if (!o) return null;
  const slug = pickSlug(o.slug);
  if (!slug) {
    log("blog skip row", "missing slug");
    return null;
  }
  const title = o.title;
  const excerpt = o.excerpt;
  const content = o.body ?? o.content;
  if (!title || !excerpt || !content) {
    log("blog skip row", `incomplete fields for slug=${slug}`);
    return null;
  }

  let published = false;
  if (o.status === "published") published = true;
  else if (o.status === "draft") published = false;
  else if (typeof o.published === "boolean") published = o.published;

  const publishedAt = parseDate(o.publishedAt) ?? parseDate(o.updatedAt);
  const readingTime =
    typeof o.readTime === "number"
      ? o.readTime
      : typeof o.readingTime === "number"
        ? o.readingTime
        : null;
  const viewCount =
    typeof o.views === "number"
      ? o.views
      : typeof o.viewCount === "number"
        ? o.viewCount
        : 0;
  const coverImage =
    typeof o.coverImage === "string"
      ? o.coverImage
      : typeof o.thumbnail === "string"
        ? o.thumbnail
        : null;
  const tags = Array.isArray(o.tags)
    ? o.tags.filter((t): t is string => typeof t === "string" && t.length > 0)
    : [];

  return {
    slug,
    title: title as Prisma.InputJsonValue,
    excerpt: excerpt as Prisma.InputJsonValue,
    content: content as Prisma.InputJsonValue,
    coverImage,
    published,
    publishedAt: published ? publishedAt : null,
    readingTime,
    viewCount,
    tags,
  };
}

async function migrateBlogPosts() {
  const rows = readJsonFile<unknown[]>("blog-posts.json");
  if (!rows) return;
  if (!Array.isArray(rows)) {
    log("blog-posts.json", "root is not an array — skipped");
    return;
  }
  let n = 0;
  for (const raw of rows) {
    const norm = normalizeBlogPost(raw);
    if (!norm) continue;

    for (const name of norm.tags) {
      await prisma.tag.upsert({
        where: { name },
        create: { name },
        update: {},
      });
    }

    await prisma.blogPost.upsert({
      where: { slug: norm.slug },
      create: {
        slug: norm.slug,
        title: norm.title,
        content: norm.content,
        excerpt: norm.excerpt,
        coverImage: norm.coverImage,
        published: norm.published,
        publishedAt: norm.publishedAt,
        readingTime: norm.readingTime,
        viewCount: norm.viewCount,
        tags: { connect: norm.tags.map((name) => ({ name })) },
      },
      update: {
        title: norm.title,
        content: norm.content,
        excerpt: norm.excerpt,
        coverImage: norm.coverImage,
        published: norm.published,
        publishedAt: norm.publishedAt,
        readingTime: norm.readingTime,
        viewCount: norm.viewCount,
        tags: { set: norm.tags.map((name) => ({ name })) },
      },
    });
    n++;
  }
  log("blog-posts done", `${n} posts upserted`);
}

async function migrateSeoConfig() {
  const cfg = readJsonFile<Record<string, unknown>>("seo-config.json");
  if (!cfg) return;

  const meta = asRecord(cfg.meta);
  const title = (meta?.title as Prisma.InputJsonValue) ?? {};
  const description = (meta?.description as Prisma.InputJsonValue) ?? {};
  const canonical =
    typeof meta?.canonical === "string" ? meta.canonical : null;
  const og = asRecord(cfg.openGraph);
  const ogImage = typeof og?.image === "string" ? og.image : null;

  const robotsObj = asRecord(cfg.robots);
  const robots =
    robotsObj?.allowAll === false
      ? "noindex,nofollow"
      : "index,follow";

  const pageKey = "site";
  const jsonLd = cfg as Prisma.InputJsonValue;

  await prisma.seoMeta.upsert({
    where: { pageKey },
    create: {
      pageKey,
      title,
      description,
      ogImage,
      canonical,
      robots,
      jsonLd,
    },
    update: {
      title,
      description,
      ogImage,
      canonical,
      robots,
      jsonLd,
    },
  });
  log("seo-config.json done", `pageKey=${pageKey}`);
}

type NavbarFile = {
  brand?: Record<string, unknown>;
  menuItems?: Array<{
    id?: string;
    label: Record<string, string>;
    href: string;
    order: number;
    enabled?: boolean;
  }>;
  cta?: Record<string, unknown>;
};

async function migrateNavbarConfig() {
  const cfg = readJsonFile<NavbarFile>("navbar-config.json");
  if (!cfg) return;

  if (cfg.brand) {
    await prisma.siteConfig.upsert({
      where: { key: "navbar.brand" },
      create: {
        key: "navbar.brand",
        value: cfg.brand as Prisma.InputJsonValue,
        group: "navbar",
        label: "Navbar brand",
        type: "json",
      },
      update: { value: cfg.brand as Prisma.InputJsonValue },
    });
  }
  if (cfg.cta) {
    await prisma.siteConfig.upsert({
      where: { key: "navbar.cta" },
      create: {
        key: "navbar.cta",
        value: cfg.cta as Prisma.InputJsonValue,
        group: "navbar",
        label: "Navbar CTA",
        type: "json",
      },
      update: { value: cfg.cta as Prisma.InputJsonValue },
    });
  }

  const items = Array.isArray(cfg.menuItems) ? cfg.menuItems : [];
  await prisma.$transaction(async (tx) => {
    await tx.navbarConfig.deleteMany({});
    if (items.length > 0) {
      await tx.navbarConfig.createMany({
        data: items.map((item) => ({
          label: item.label as Prisma.InputJsonValue,
          href: item.href,
          order: typeof item.order === "number" ? item.order : 0,
          isActive: item.enabled !== false,
          openNew: false,
        })),
      });
    }
  });
  log("navbar-config.json done", `${items.length} menu rows`);
}

type ContactJson = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  status?: string;
  ip?: string;
  timestamp?: string;
  [key: string]: unknown;
};

async function migrateContactSubmissions() {
  const rows = readJsonFile<ContactJson[]>("contact-submissions.json");
  if (!rows) return;
  if (!Array.isArray(rows)) {
    log("contact-submissions.json", "root is not an array — skipped");
    return;
  }
  let n = 0;
  for (const row of rows) {
    if (typeof row.id !== "string" || !row.id) continue;
    const name = typeof row.name === "string" ? row.name : "";
    const email = typeof row.email === "string" ? row.email : "";
    const message = typeof row.message === "string" ? row.message : "";
    if (!name || !email || !message) {
      log("contact skip row", `id=${row.id} missing core fields`);
      continue;
    }
    const phone = typeof row.phone === "string" ? row.phone : null;
    const status = mapContactStatus(row.status);
    const ipHash =
      typeof row.ip === "string" && row.ip.length > 0
        ? hashContactIp(row.ip)
        : null;

    const restEntries = Object.entries(row).filter(
      ([key]) =>
        ![
          "id",
          "name",
          "email",
          "phone",
          "message",
          "status",
          "ip",
          "timestamp",
        ].includes(key),
    );
    const sourceRaw = JSON.stringify(Object.fromEntries(restEntries));
    const source = sourceRaw === "{}" ? null : sourceRaw;

    const createdAt = parseDate(row.timestamp) ?? undefined;

    await prisma.contactSubmission.upsert({
      where: { id: row.id },
      create: {
        id: row.id,
        name,
        email,
        phone,
        message,
        status,
        source,
        ipHash,
        ...(createdAt ? { createdAt } : {}),
      },
      update: {
        name,
        email,
        phone,
        message,
        status,
        source,
        ipHash,
      },
    });
    n++;
  }
  log("contact-submissions.json done", `${n} rows upserted`);
}

async function migrateHeroData() {
  const hero = readJsonFile<Record<string, unknown>>("hero-data.json");
  if (!hero) return;

  const group = "hero";
  const keys = ["profile", "content", "socialMedia", "appearance"] as const;
  for (const k of keys) {
    if (!(k in hero)) continue;
    const key = `hero.${k}`;
    const value = hero[k] as Prisma.InputJsonValue;
    await prisma.siteConfig.upsert({
      where: { key },
      create: {
        key,
        value,
        group,
        label: `Hero ${k}`,
        type: "json",
      },
      update: { value },
    });
  }
  log("hero-data.json done", `keys: ${keys.filter((k) => k in hero).join(", ")}`);
}

function categoryEntryName(item: unknown): string {
  if (typeof item === "string") return item.trim();
  const o = asRecord(item);
  if (!o) return "";
  if (typeof o.name === "string") return o.name.trim();
  if (typeof o.slug === "string") return o.slug.trim();
  return "";
}

async function migrateSiteConfigFile() {
  const filename = "site-config.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    await upsertSiteConfigRow(
      `site.${k}`,
      v as Prisma.InputJsonValue,
      "site",
      `Site ${k}`,
    );
    n++;
  }
  log(`${filename} done`, `${n} records`);
}

async function migrateAboutFile() {
  const filename = "about.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    await upsertSiteConfigRow(
      `about.${k}`,
      v as Prisma.InputJsonValue,
      "about",
      `About ${k}`,
    );
    n++;
  }
  log(`${filename} done`, `${n} records`);
}

async function migrateFaqData() {
  const filename = "faq-data.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  const items = Array.isArray(data.items) ? data.items : [];
  await upsertSiteConfigRow(
    "faq.items",
    items as Prisma.InputJsonValue,
    "faq",
    "FAQ items",
  );
  log(`${filename} done`, `1 records`);
}

async function migrateProjectsData() {
  const filename = "projects-data.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  const items = Array.isArray(data.projects) ? data.projects : [];
  await upsertSiteConfigRow(
    "projects.items",
    items as Prisma.InputJsonValue,
    "projects",
    "Project items",
  );
  log(`${filename} done`, `1 records`);
}

async function migrateTestimonialsData() {
  const filename = "testimonials-data.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  const items = Array.isArray(data.testimonials) ? data.testimonials : [];
  await upsertSiteConfigRow(
    "testimonials.items",
    items as Prisma.InputJsonValue,
    "testimonials",
    "Testimonial items",
  );
  log(`${filename} done`, `1 records`);
}

async function migrateSocialData() {
  const filename = "social-data.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  const links = Array.isArray(data.links) ? data.links : [];
  await upsertSiteConfigRow(
    "social.links",
    links as Prisma.InputJsonValue,
    "social",
    "Social links",
  );
  log(`${filename} done`, `1 records`);
}

async function migrateSkillsData() {
  const filename = "skills-data.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  const items = Array.isArray(data.skills) ? data.skills : [];
  await upsertSiteConfigRow(
    "skills.items",
    items as Prisma.InputJsonValue,
    "skills",
    "Skill items",
  );
  log(`${filename} done`, `1 records`);
}

async function migrateBlogCategories() {
  const filename = "blog-categories.json";
  const raw = readJsonIfPresent<unknown>(filename);
  if (raw === null) {
    log(`${filename} done`, "0 records");
    return;
  }
  if (!Array.isArray(raw)) {
    log(`${filename} done`, "0 records");
    return;
  }
  let n = 0;
  for (const item of raw) {
    const tagName = categoryEntryName(item);
    if (!tagName) continue;
    await prisma.tag.upsert({
      where: { name: tagName },
      create: { name: tagName },
      update: {},
    });
    n++;
  }
  log(`${filename} done`, `${n} records`);
}

async function migrateContactConfig() {
  const filename = "contact-config.json";
  const data = readJsonIfPresent<Record<string, unknown>>(filename);
  if (!data) {
    log(`${filename} done`, "0 records");
    return;
  }
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    await upsertSiteConfigRow(
      `contact.${k}`,
      v as Prisma.InputJsonValue,
      "contact",
      `Contact ${k}`,
    );
    n++;
  }
  log(`${filename} done`, `${n} records`);
}

function sameL(s: string): { az: string; en: string; ru: string } {
  return { az: s, en: s, ru: s };
}


async function migrateHomepageMarketingContent() {
  const testimonials = [
    {
      id: 1,
      name: sameL("Əli Həsənov"),
      role: sameL("CEO"),
      company: sameL("TechStart AZ"),
      avatar: "",
      rating: 5,
      text: {
        az: "Mükəmməl iş! SEO strategiyası sayəsində 3 ayda organik trafikimiz 127% artdı.",
        en: "Excellent work! Thanks to the SEO strategy, our organic traffic increased by 127% in 3 months.",
        ru: "Отличная работа! Благодаря SEO-стратегии наш органический трафик вырос на 127% за 3 месяца.",
      },
      enabled: true,
      approved: true,
      order: 1,
    },
    {
      id: 2,
      name: sameL("Leyla Məmmədova"),
      role: sameL("Marketing Director"),
      company: sameL("Retail Pro"),
      avatar: "",
      rating: 5,
      text: {
        az: "Content marketinq proqramı bizim satışlarımızı 2 dəfə artırdı. Tövsiyə edirəm!",
        en: "The content marketing program doubled our sales. Highly recommended!",
        ru: "Программа контент-маркетинга удвоила наши продажи. Рекомендую!",
      },
      enabled: true,
      approved: true,
      order: 2,
    },
    {
      id: 3,
      name: sameL("Rauf Əliyev"),
      role: sameL("Founder"),
      company: sameL("E-com Solutions"),
      avatar: "",
      rating: 5,
      text: {
        az: "Professional yanaşma və ölçülən nəticələr. Email kampaniyamızın ROI-si 340% oldu.",
        en: "Professional approach and measurable results. Our email campaign ROI was 340%.",
        ru: "Профессиональный подход и измеримые результаты. ROI нашей email-кампании составил 340%.",
      },
      enabled: true,
      approved: true,
      order: 3,
    },
    {
      id: 4,
      name: sameL("Nigar Qasımova"),
      role: sameL("Brand Manager"),
      company: sameL("Fashion AZ"),
      avatar: "",
      rating: 5,
      text: {
        az: "Sosial media idarəçiliyi ilə brendimizin tanınırlığı 6 ayda 3 dəfə artdı.",
        en: "Brand awareness tripled in 6 months with social media management.",
        ru: "Узнаваемость бренда утроилась за 6 месяцев благодаря управлению соцсетями.",
      },
      enabled: true,
      approved: true,
      order: 4,
    },
    {
      id: 5,
      name: sameL("Kamran Nəsirov"),
      role: sameL("CEO"),
      company: sameL("B2B Global"),
      avatar: "",
      rating: 5,
      text: {
        az: "LinkedIn strategiyası ilə aylıq 15+ keyfiyyətli lead əldə edirik.",
        en: "We get 15+ quality leads per month with the LinkedIn strategy.",
        ru: "Получаем 15+ качественных лидов в месяц благодаря LinkedIn-стратегии.",
      },
      enabled: true,
      approved: true,
      order: 5,
    },
    {
      id: 6,
      name: sameL("Sevinc Həsənli"),
      role: sameL("Marketing Manager"),
      company: sameL("SaaS Platform"),
      avatar: "",
      rating: 5,
      text: {
        az: "Google Ads kampaniyamızın CPC-si 40% azaldı, konversiya isə 2 dəfə artdı.",
        en: "Our Google Ads CPC decreased 40% while conversions doubled.",
        ru: "CPC нашей рекламы в Google снизился на 40%, а конверсии удвоились.",
      },
      enabled: true,
      approved: true,
      order: 6,
    },
  ];

  await upsertSiteConfigRow(
    "testimonials.items",
    testimonials as unknown as Prisma.InputJsonValue,
    "testimonials",
    "Testimonial items",
  );
  await upsertSiteConfigRow(
    "testimonials.meta",
    {
      title: {
        az: "Müştəri rəyləri",
        en: "Client testimonials",
        ru: "Отзывы клиентов",
      },
      subtitle: {
        az: "Real nəticələr, real komandalar.",
        en: "Real results from real teams.",
        ru: "Реальные результаты от реальных команд.",
      },
      showRating: true,
    } as unknown as Prisma.InputJsonValue,
    "testimonials",
    "Testimonials section meta",
  );

  const skillsDocument = {
    overline: { az: "XİDMƏTLƏR", en: "SERVICES", ru: "УСЛУГИ" },
    heading: { az: "Nə edə bilərəm?", en: "What I do?", ru: "Что я делаю?" },
    subtitle: {
      az: "Strategiya, texnologiya və ölçülən nəticələr bir yerdə.",
      en: "Strategy, technology and measurable results in one place.",
      ru: "Стратегия, технологии и измеримые результаты в одном месте.",
    },
    skills: [
      {
        id: 1,
        icon: "🔍",
        iconColor: "#7C3AED",
        cardColor: "#faf5ff",
        title: { az: "SEO & Kontent", en: "SEO & Content", ru: "SEO и контент" },
        description: {
          az: "Axtarış motorlarında yüksək mövqe və organik trafik artımı üçün kompleks SEO strategiyası.",
          en: "Comprehensive SEO strategy for high search rankings and organic traffic growth.",
          ru: "Комплексная SEO-стратегия для высоких позиций и роста органического трафика.",
        },
        badge: { az: "Ən populyar", en: "Most popular", ru: "Самый популярный" },
        enabled: true,
        order: 1,
      },
      {
        id: 2,
        icon: "📊",
        iconColor: "#2563EB",
        cardColor: "#eff6ff",
        title: {
          az: "Ödənişli Reklam",
          en: "Paid Advertising",
          ru: "Платная реклама",
        },
        description: {
          az: "Google Ads, Meta Ads, LinkedIn — maksimum ROI üçün optimallaşdırılmış kampaniyalar.",
          en: "Google Ads, Meta Ads, LinkedIn — optimized campaigns for maximum ROI.",
          ru: "Google Ads, Meta Ads, LinkedIn — оптимизированные кампании для максимального ROI.",
        },
        enabled: true,
        order: 2,
      },
      {
        id: 3,
        icon: "📱",
        iconColor: "#06B6D4",
        cardColor: "#ecfeff",
        title: { az: "Sosial Media", en: "Social Media", ru: "Соцсети" },
        description: {
          az: "Brand şüurunun artırılması, community idarəçiliyi və influencer əməkdaşlığı.",
          en: "Brand awareness, community management and influencer partnerships.",
          ru: "Узнаваемость бренда, управление сообществом и партнёрства с инфлюенсерами.",
        },
        enabled: true,
        order: 3,
      },
      {
        id: 4,
        icon: "✉️",
        iconColor: "#059669",
        cardColor: "#ecfdf5",
        title: { az: "Email Marketinq", en: "Email Marketing", ru: "Email-маркетинг" },
        description: {
          az: "Avtomatlaşdırılmış email axınları, segmentasiya və A/B testləri ilə konversiya artımı.",
          en: "Automated email flows, segmentation and A/B tests for conversion growth.",
          ru: "Автоматические цепочки, сегментация и A/B-тесты для роста конверсий.",
        },
        enabled: true,
        order: 4,
      },
      {
        id: 5,
        icon: "📈",
        iconColor: "#DC2626",
        cardColor: "#fef2f2",
        title: { az: "Analitika", en: "Analytics", ru: "Аналитика" },
        description: {
          az: "GA4, Hotjar, Search Console — məlumat əsaslı qərarlar üçün tam hesabatlar.",
          en: "GA4, Hotjar, Search Console — full reports for data-driven decisions.",
          ru: "GA4, Hotjar, Search Console — отчёты для решений на основе данных.",
        },
        enabled: true,
        order: 5,
      },
    ],
  };

  await upsertSiteConfigRow(
    "skills.items",
    skillsDocument as unknown as Prisma.InputJsonValue,
    "skills",
    "Skills / services (homepage)",
  );

  await upsertSiteConfigRow(
    "site.tagline",
    {
      az: "Marketinq strategiyası ilə ölçülən böyümə.",
      en: "Measurable growth through marketing strategy.",
      ru: "Измеримый рост через маркетинговую стратегию.",
    } as unknown as Prisma.InputJsonValue,
    "site",
    "Site tagline (footer)",
  );

  log("homepage marketing content", "testimonials + skills + site.tagline");
}

async function main() {
  log("start", DATA_DIR);
  await migrateBlogPosts();
  await migrateSeoConfig();
  await migrateNavbarConfig();
  await migrateContactSubmissions();
  await migrateHeroData();
  await migrateSiteConfigFile();
  await migrateAboutFile();
  await migrateFaqData();
  await migrateProjectsData();
  await migrateTestimonialsData();
  await migrateSocialData();
  await migrateSkillsData();
  await migrateBlogCategories();
  await migrateContactConfig();
  await migrateDefaultMarketingSiteConfig();
  await migrateHomepageMarketingContent();
  log("complete");
}

main()
  .catch((e) => {
    console.error("[migrate] fatal", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
