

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
  if (typeof raw !== "string") return "NEW" as SubmissionStatus;
  const key = raw.toLowerCase();
  const map: Record<string, string> = {
    pending: "NEW",
    new: "NEW",
    read: "READ",
    contacted: "READ",
    replied: "REPLIED",
    qualified: "REPLIED",
    archived: "ARCHIVED",
    closed: "ARCHIVED",
    spam: "SPAM",
  };
  return (map[key] ?? "NEW") as SubmissionStatus;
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
  const items = Array.isArray(cfg?.menuItems) ? cfg!.menuItems! : [];

  const brand = cfg?.brand as Record<string, string> | undefined;
  const logoText =
    brand && typeof brand === "object"
      ? {
          az: String(brand.az ?? "Portfolio"),
          en: brand.en !== undefined ? String(brand.en) : undefined,
          ru: brand.ru !== undefined ? String(brand.ru) : undefined,
        }
      : { az: "Portfolio", en: "Portfolio", ru: "Портфолио" };

  const links = items
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (typeof a.order === "number" ? a.order : 0) - (typeof b.order === "number" ? b.order : 0))
    .map((item, i) => {
      const lab = item.label ?? {};
      return {
        id: typeof item.id === "string" && item.id ? item.id : `nav-${i}`,
        labelAz:
          typeof lab.az === "string" && lab.az
            ? lab.az
            : typeof lab.en === "string"
              ? lab.en
              : item.href,
        labelEn: typeof lab.en === "string" ? lab.en : undefined,
        labelRu: typeof lab.ru === "string" ? lab.ru : undefined,
        url: item.href,
        newTab: false,
        hidden: false,
      };
    });

  const cta = cfg?.cta as Record<string, unknown> | undefined;
  const ctaText = (cta?.text ?? {}) as Record<string, string>;
  const ctaLabel = {
    az: String(ctaText.az ?? "İşə başlayaq"),
    en: ctaText.en !== undefined ? String(ctaText.en) : undefined,
    ru: ctaText.ru !== undefined ? String(ctaText.ru) : undefined,
  };

  await prisma.navbarConfig.upsert({
    where: { id: "navbar" },
    create: {
      id: "navbar",
      logoType: "text",
      logoText: logoText as Prisma.InputJsonValue,
      logoImageUrl: null,
      logoAlt: null,
      links: links as Prisma.InputJsonValue,
      ctaLabel: ctaLabel as Prisma.InputJsonValue,
      ctaUrl: typeof cta?.href === "string" ? cta.href : "/contact",
      ctaStyle: "primary",
      ctaVisible: cta?.enabled !== false,
      announcementActive: false,
      announcementText: { az: "", en: "", ru: "" } as Prisma.InputJsonValue,
      announcementUrl: null,
      announcementColor: null,
      announcementClosable: true,
      isSticky: true,
      transparentHero: true,
    },
    update: {
      logoText: logoText as Prisma.InputJsonValue,
      links: links as Prisma.InputJsonValue,
      ctaLabel: ctaLabel as Prisma.InputJsonValue,
      ctaUrl: typeof cta?.href === "string" ? cta.href : "/contact",
      ctaVisible: cta?.enabled !== false,
    },
  });

  if (cfg?.brand) {
    await prisma.siteConfig.upsert({
      where: { key: "navbar.brand" },
      create: {
        key: "navbar.brand",
        value: cfg.brand as Prisma.InputJsonValue,
        group: "navbar",
        label: "Navbar brand (legacy)",
        type: "json",
      },
      update: { value: cfg.brand as Prisma.InputJsonValue },
    });
  }
  if (cfg?.cta) {
    await prisma.siteConfig.upsert({
      where: { key: "navbar.cta" },
      create: {
        key: "navbar.cta",
        value: cfg.cta as Prisma.InputJsonValue,
        group: "navbar",
        label: "Navbar CTA (legacy)",
        type: "json",
      },
      update: { value: cfg.cta as Prisma.InputJsonValue },
    });
  }

  log("navbar-config.json done", `singleton + ${items.length} links`);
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
    if (k === "hero") {
      continue;
    }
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

async function migrateAboutDefaults() {
  const L = (az: string, en: string, ru: string) => ({ az, en, ru });

  const aboutHeroValue = {
    headline: {
      az: "Biznesinizi data əsaslı strategiyalar ilə böyüdürəm",
      en: "I grow your business with data-driven strategies",
      ru: "Развиваю ваш бизнес через стратегии на основе данных",
    },
    subtitle: {
      az: "5+ il ərzində 30+ şirkətə ölçülən marketinq nəticələri verdim.",
      en: "5+ years of measurable marketing results for 30+ companies.",
      ru: "5+ лет измеримых результатов для 30+ компаний.",
    },
    bio: {
      az: "Mən 5+ illik təcrübəyə malik marketinq mütəxəssisiyəm.",
      en: "I am a marketing specialist with 5+ years of experience.",
      ru: "Я специалист по маркетингу с опытом 5+ лет.",
    },
    photo: "",
    cv_url: "",
    stats: {
      years: "5+",
      projects: "30+",
      satisfaction: "98%",
      traffic: "127%",
    },
    availability_status: "open",
    availability_text: {
      az: "Yeni layihələr üçün açıqam",
      en: "Available for new projects",
      ru: "Открыт для новых проектов",
    },
  } satisfies Record<string, unknown>;

  await prisma.siteConfig.upsert({
    where: { key: "about.hero" },
    update: {
      value: aboutHeroValue as Prisma.InputJsonValue,
    },
    create: {
      key: "about.hero",
      group: "about",
      label: "About Hero",
      type: "json",
      value: aboutHeroValue as Prisma.InputJsonValue,
    },
  });
  log("seed SiteConfig", "about.hero (forced new shape)");

  await ensureSiteConfigIfMissing(
    "about.value_props",
    [
      {
        icon: "🎯",
        title: L("Strategiya əsaslı", "Strategy-driven", "На основе стратегии"),
        desc: L(
          "Hər kampaniya məqsədyönlü strategiya ilə başlayır — təsadüfi yox, planlı böyümə.",
          "Every campaign starts with a purposeful strategy — planned growth, not guesswork.",
          "Каждая кампания начинается с целенаправленной стратегии — планомерный рост, а не догадки.",
        ),
      },
      {
        icon: "📊",
        title: L("Məlumat əsaslı", "Data-driven", "На основе данных"),
        desc: L(
          "Qərarlar fərziyyə ilə yox, real analitika və A/B testləri ilə verilir.",
          "Decisions are based on real analytics and A/B tests, not assumptions.",
          "Решения основаны на реальной аналитике и A/B-тестах, а не на предположениях.",
        ),
      },
      {
        icon: "💰",
        title: L("ROI fokuslu", "ROI-focused", "Фокус на ROI"),
        desc: L(
          "Hər xərclənən manat ölçülür — investisiya gəlirini maksimuma çatdırırıq.",
          "Every dollar spent is measured — we maximize return on investment.",
          "Каждый потраченный рубль измеряется — максимизируем возврат инвестиций.",
        ),
      },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About value propositions",
  );

  await ensureSiteConfigIfMissing(
    "about.skills",
    {
      hard: [
        { name: L("SEO & Axtarış optimizasiyası", "SEO & Search optimization", "SEO и поисковая оптимизация"), percent: 90 },
        { name: L("Content marketinq", "Content marketing", "Контент-маркетинг"), percent: 85 },
        { name: L("Ödənişli reklam (PPC)", "Paid advertising (PPC)", "Платная реклама (PPC)"), percent: 80 },
        { name: L("Sosial media marketinq", "Social media marketing", "Маркетинг в соцсетях"), percent: 85 },
        { name: L("Email marketinq", "Email marketing", "Email-маркетинг"), percent: 75 },
      ],
      soft: [
        { icon: "👥", name: L("Liderlik", "Leadership", "Лидерство") },
        { icon: "💬", name: L("Kommunikasiya", "Communication", "Коммуникация") },
        { icon: "🧠", name: L("Analitik düşüncə", "Analytical thinking", "Аналитическое мышление") },
        { icon: "🎨", name: L("Kreativlik", "Creativity", "Креативность") },
      ],
    } as unknown as Prisma.InputJsonValue,
    "about",
    "About skills",
  );

  await ensureSiteConfigIfMissing(
    "about.achievements",
    [
      { number: "127%", label: L("Organik trafik artımı", "Organic traffic growth", "Рост органического трафика"), detail: L("6 ay ərzində ortalama", "Average over 6 months", "В среднем за 6 месяцев"), icon: "📈" },
      { number: "200+", label: L("Kampaniya", "Campaigns", "Кампаний"), detail: L("Uğurla tamamlanmış", "Successfully completed", "Успешно завершено"), icon: "🚀" },
      { number: "340%", label: L("Email ROI", "Email ROI", "Email ROI"), detail: L("Ən yüksək nəticə", "Best result", "Лучший результат"), icon: "✉️" },
      { number: "15+", label: L("Aylıq lead", "Monthly leads", "Ежемесячных лидов"), detail: L("LinkedIn strategiyası ilə", "Via LinkedIn strategy", "Через стратегию LinkedIn"), icon: "🔗" },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About achievements",
  );

  await ensureSiteConfigIfMissing(
    "about.timeline",
    [
      {
        year: "2024",
        title: L("Senior Marketinq Menecer", "Senior Marketing Manager", "Старший маркетинг-менеджер"),
        company: L("TechCorp", "TechCorp", "TechCorp"),
        desc: L(
          "Rəqəmsal marketinq komandanın rəhbərliyi, omnichannel strategiya, 2M+ büdcə idarəçiliyi.",
          "Leading digital marketing team, omnichannel strategy, managing $2M+ budget.",
          "Руководство командой цифрового маркетинга, омниканальная стратегия, управление бюджетом $2M+.",
        ),
      },
      {
        year: "2022",
        title: L("Marketinq Menecer", "Marketing Manager", "Маркетинг-менеджер"),
        company: L("Digital Agency", "Digital Agency", "Digital Agency"),
        desc: L(
          "B2B və B2C müştərilər üçün SEO, PPC və sosial media kampaniyalarının idarəsi.",
          "Managing SEO, PPC and social media campaigns for B2B and B2C clients.",
          "Управление SEO, PPC и SMM кампаниями для B2B и B2C клиентов.",
        ),
      },
      {
        year: "2020",
        title: L("Content Marketinq Mütəxəssisi", "Content Marketing Specialist", "Специалист по контент-маркетингу"),
        company: L("StartUp Hub", "StartUp Hub", "StartUp Hub"),
        desc: L(
          "Blog, email və video content strategiyasının qurulması və icra edilməsi.",
          "Building and executing blog, email and video content strategy.",
          "Разработка и реализация стратегии блог-, email- и видеоконтента.",
        ),
      },
      {
        year: "2018",
        title: L("Marketinq Assistenti", "Marketing Assistant", "Ассистент маркетолога"),
        company: L("Media Group", "Media Group", "Media Group"),
        desc: L(
          "Sosial media idarəçiliyi, bazar araşdırması və kampaniya dəstəyi.",
          "Social media management, market research and campaign support.",
          "Управление соцсетями, исследование рынка и поддержка кампаний.",
        ),
      },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About timeline",
  );

  await ensureSiteConfigIfMissing(
    "about.philosophy",
    {
      quote: L(
        "Yaxşı marketinq müştərini tapmır — müştəri onu tapır.",
        "Good marketing doesn't find customers — customers find it.",
        "Хороший маркетинг не ищет клиентов — клиенты находят его.",
      ),
      author: "Marketing Manager",
      principles: [
        {
          icon: "🔬",
          title: L("Test et, öyrən, təkrarla", "Test, learn, iterate", "Тестируй, учись, повторяй"),
          desc: L(
            "Hər kampaniya bir eksperimentdir — məlumat toplayırıq və davamlı təkmilləşdiririk.",
            "Every campaign is an experiment — we gather data and continuously improve.",
            "Каждая кампания — эксперимент: собираем данные и непрерывно улучшаем.",
          ),
        },
        {
          icon: "🤝",
          title: L("Müştəri mərkəzli", "Customer-centric", "Клиентоориентированность"),
          desc: L(
            "Hər qərar hədəf auditoriyasının ehtiyaclarına əsaslanır.",
            "Every decision is based on the needs of the target audience.",
            "Каждое решение основано на потребностях целевой аудитории.",
          ),
        },
        {
          icon: "📐",
          title: L("Ölçülən nəticələr", "Measurable results", "Измеримые результаты"),
          desc: L(
            "KPI və metrikalar olmadan marketinq yoxdur — hər şey ölçülməlidir.",
            "No marketing without KPIs and metrics — everything must be measured.",
            "Нет маркетинга без KPI и метрик — всё должно быть измеримо.",
          ),
        },
        {
          icon: "⚡",
          title: L("Çevik və adaptiv", "Agile & adaptive", "Гибкость и адаптивность"),
          desc: L(
            "Bazara tez reaksiya vermək üçün sprint əsaslı marketinq iş axını.",
            "Sprint-based marketing workflow for quick market response.",
            "Спринт-ориентированный маркетинг для быстрой реакции на рынок.",
          ),
        },
      ],
    } as unknown as Prisma.InputJsonValue,
    "about",
    "About philosophy",
  );

  await ensureSiteConfigIfMissing(
    "about.tools",
    [
      { name: "Google Analytics 4", icon: "📊", level: "expert" },
      { name: "SEMrush", icon: "🔍", level: "expert" },
      { name: "HubSpot", icon: "🟠", level: "advanced" },
      { name: "Google Ads", icon: "📢", level: "expert" },
      { name: "Meta Business Suite", icon: "📱", level: "advanced" },
      { name: "Mailchimp", icon: "✉️", level: "advanced" },
      { name: "Canva", icon: "🎨", level: "intermediate" },
      { name: "Hotjar", icon: "🔥", level: "advanced" },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About tools",
  );

  await ensureSiteConfigIfMissing(
    "about.certifications",
    [
      { name: L("Google Analytics Sertifikatı", "Google Analytics Certified", "Сертификат Google Analytics"), issuer: "Google", date: "2024", icon: "🏆", image: "", credential_url: "", color: "#4285F4" },
      { name: L("Meta Blueprint", "Meta Blueprint", "Meta Blueprint"), issuer: "Meta", date: "2023", icon: "🏆", image: "", credential_url: "", color: "#0668E1" },
      { name: L("HubSpot Content Marketing", "HubSpot Content Marketing", "HubSpot Content Marketing"), issuer: "HubSpot", date: "2023", icon: "🏆", image: "", credential_url: "", color: "#FF7A59" },
      { name: L("Google Ads Sertifikatı", "Google Ads Certified", "Сертификат Google Ads"), issuer: "Google", date: "2024", icon: "🏆", image: "", credential_url: "", color: "#4285F4" },
      { name: L("SEMrush SEO Toolkit", "SEMrush SEO Toolkit", "SEMrush SEO Toolkit"), issuer: "SEMrush", date: "2023", icon: "🏆", image: "", credential_url: "", color: "#FF642D" },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About certifications",
  );

  await ensureSiteConfigIfMissing(
    "about.education",
    [
      {
        icon: "🎓",
        degree: L("Marketinq üzrə Bakalavr", "Bachelor in Marketing", "Бакалавр маркетинга"),
        institution: "ADU",
        years: "2015 — 2019",
        field: L("Marketinq və reklam", "Marketing & Advertising", "Маркетинг и реклама"),
        desc: L("", "", ""),
      },
      {
        icon: "📚",
        degree: L("Digital Marketing", "Digital Marketing", "Digital Marketing"),
        institution: "Google Digital Garage",
        years: "2022",
        field: L("Rəqəmsal marketinq", "Digital marketing", "Цифровой маркетинг"),
        desc: L("", "", ""),
      },
      {
        icon: "📚",
        degree: L("Growth Marketing", "Growth Marketing", "Growth Marketing"),
        institution: "CXL Institute",
        years: "2023",
        field: L("Growth marketinq", "Growth marketing", "Growth-маркетинг"),
        desc: L("", "", ""),
      },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About education",
  );

  await ensureSiteConfigIfMissing(
    "about.languages",
    [
      { flag: "🇦🇿", name: L("Azərbaycan dili", "Azerbaijani", "Азербайджанский"), level: "native", percent: 100 },
      { flag: "🇬🇧", name: L("İngilis dili", "English", "Английский"), level: "professional", percent: 85 },
      { flag: "🇷🇺", name: L("Rus dili", "Russian", "Русский"), level: "fluent", percent: 90 },
      { flag: "🇹🇷", name: L("Türk dili", "Turkish", "Турецкий"), level: "basic", percent: 40 },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About languages",
  );

  await ensureSiteConfigIfMissing(
    "about.press",
    [
      {
        publication: "Marketing Weekly",
        title: L("Rəqəmsal marketinqdə yeni trendlər", "New trends in digital marketing", "Новые тренды цифрового маркетинга"),
        date: "2024-06",
        quote: L("", "", ""),
        url: "",
      },
      {
        publication: "Business AZ",
        title: L("SEO strategiyası ilə 127% trafik artımı", "127% traffic growth with SEO strategy", "Рост трафика на 127% с помощью SEO"),
        date: "2024-03",
        quote: L("", "", ""),
        url: "",
      },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About press",
  );

  await ensureSiteConfigIfMissing(
    "about.faq",
    [
      { question: L("Hansı ölkələrdə işləyirsiniz?", "Which countries do you work in?", "В каких странах вы работаете?"), answer: L("Uzaqdan bütün dünyada işləyirəm. Əsas bazarım Azərbaycan, Türkiyə və MDB ölkələridir.", "I work remotely worldwide. My primary markets are Azerbaijan, Turkey and CIS countries.", "Работаю удалённо по всему миру. Основные рынки — Азербайджан, Турция и страны СНГ.") },
      { question: L("Uzaqdan əməkdaşlıq mümkündürmü?", "Is remote collaboration possible?", "Возможно ли удалённое сотрудничество?"), answer: L("Bəli, bütün layihələrim uzaqdan idarə olunur. Zoom, Slack və Notion istifadə edirəm.", "Yes, all my projects are managed remotely. I use Zoom, Slack and Notion.", "Да, все мои проекты управляются удалённо. Использую Zoom, Slack и Notion.") },
      { question: L("Minimum büdcə nədir?", "What is the minimum budget?", "Какой минимальный бюджет?"), answer: L("Layihənin həcminə görə dəyişir. Pulsuz 30 dəqiqəlik məsləhət üçün əlaqə saxlayın.", "It varies by project scope. Contact me for a free 30-minute consultation.", "Зависит от объёма проекта. Свяжитесь для бесплатной 30-минутной консультации.") },
      { question: L("Nə qədər müddətə kontraktla işləyirsiniz?", "What contract durations do you offer?", "На какой срок вы заключаете контракт?"), answer: L("Minimum 3 aylıq əməkdaşlıq tövsiyə edirəm. Bir dəfəlik audit xidmətləri də mövcuddur.", "I recommend a minimum 3-month engagement. One-time audit services are also available.", "Рекомендую минимум 3 месяца сотрудничества. Разовые аудиты тоже доступны.") },
    ] as unknown as Prisma.InputJsonValue,
    "about",
    "About FAQ",
  );

  await ensureSiteConfigIfMissing(
    "about.booking",
    {
      url: "",
      heading: L(
        "Pulsuz 30 dəqiqəlik məsləhət",
        "Free 30-minute consultation",
        "Бесплатная 30-минутная консультация",
      ),
      subtitle: L(
        "Marketinq strategiyanızı müzakirə edək.",
        "Let's discuss your marketing strategy.",
        "Давайте обсудим вашу маркетинговую стратегию.",
      ),
    } as unknown as Prisma.InputJsonValue,
    "about",
    "About booking",
  );

  log("about defaults", "13 keys seeded (if missing)");
}

async function migrateBrandDefaults() {
  const L = (az: string, en: string, ru: string) => ({ az, en, ru });

  await ensureSiteConfigIfMissing(
    "brand.colors",
    {
      primary: "#0f172a",
      accent: "#7c3aed",
      secondary: "#8b5cf6",
      success: "#059669",
      warning: "#d97706",
      danger: "#dc2626",
      background: "#ffffff",
      surface: "#ffffff",
      text_primary: "#0f172a",
      text_secondary: "#475569",
      text_muted: "#94a3b8",
      border: "#e2e8f0",
    } as unknown as Prisma.InputJsonValue,
    "brand",
    "Brand colors",
  );

  await ensureSiteConfigIfMissing(
    "brand.texts",
    {
      site_name: L("Portfolio", "Portfolio", "Портфолио"),
      site_title: L("Rəqəmsal Marketinq Mütəxəssisi", "Digital Marketing Specialist", "Специалист по цифровому маркетингу"),
      tagline: L(
        "Marketinq strategiyası ilə ölçülən böyümə.",
        "Measurable growth through marketing strategy.",
        "Измеримый рост через маркетинговую стратегию.",
      ),
      cta_primary: L("Başlayaq", "Get Started", "Начать"),
      cta_secondary: L("Ətraflı", "Learn More", "Подробнее"),
      cta_contact: L("Əlaqə", "Contact", "Контакт"),
    } as unknown as Prisma.InputJsonValue,
    "brand",
    "Brand texts",
  );

  log("brand defaults", "2 keys seeded (if missing)");
}

async function main() {
  log("start", DATA_DIR);
  await migrateBlogPosts();
  await migrateSeoConfig();
  await migrateNavbarConfig();
  await migrateContactSubmissions();
  await migrateHeroData();
  await migrateSiteConfigFile();
  await migrateFaqData();
  await migrateProjectsData();
  await migrateTestimonialsData();
  await migrateSocialData();
  await migrateSkillsData();
  await migrateBlogCategories();
  await migrateContactConfig();
  await migrateDefaultMarketingSiteConfig();
  await migrateHomepageMarketingContent();
  // about.json → about.* except hero (hero shape is owned by migrateAboutDefaults)
  await migrateAboutFile();
  await migrateAboutDefaults();
  await migrateBrandDefaults();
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
