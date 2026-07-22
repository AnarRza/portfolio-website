"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Link } from "@/i18n/navigation";

import AdminLayout from "@/components/layout/AdminLayout";
import PreviewLayout from "@/components/admin/shared/PreviewLayout";
import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import IconPicker from "@/components/admin/shared/IconPicker";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import SortableList from "@/components/admin/shared/SortableList";
import { useToast } from "@/components/ToastProvider";
import type { HomeAdminSection } from "@/lib/admin/home-section-registry";
import { deletePreviewTokenClient } from "@/lib/preview/delete-preview-token";
import type { MetricItem, PricingTier } from "@/lib/marketing/default-home-data";

type L = { az: string; en: string; ru: string };

const emptyL = (): L => ({ az: "", en: "", ru: "" });

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function asL(v: unknown): L {
  if (!isRecord(v)) return emptyL();
  return {
    az: typeof v.az === "string" ? v.az : "",
    en: typeof v.en === "string" ? v.en : "",
    ru: typeof v.ru === "string" ? v.ru : "",
  };
}

const TABS = [
  { key: "hero", label: "Hero" },
  { key: "social_proof", label: "Social Proof" },
  { key: "metrics", label: "Statistika" },
  { key: "skills", label: "Xidmətlər" },
  { key: "process", label: "Proses" },
  { key: "pricing", label: "Qiymətlər" },
  { key: "testimonials", label: "Rəylər" },
  { key: "blog", label: "Blog" },
  { key: "faq", label: "FAQ" },
  { key: "contact", label: "Əlaqə" },
  { key: "seo", label: "SEO" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

type HeroAvailability = {
  status: "open" | "busy" | "closed";
  text: L;
};

type HeroStatRow = { value: number; label: L; suffix: string };
type HeroCtaRow = {
  label: L;
  url: string;
  style: "primary" | "secondary" | "ghost";
};
type HeroFloatRow = { icon: string; value: L; label: L };

type SocialProofClientRow = {
  name: L;
  logo?: string;
  logo_url?: string;
  url?: string;
};

type SocialProofForm = {
  title: L;
  count: number;
  items: SocialProofClientRow[];
};

type SkillRow = {
  id: string;
  title: L;
  description: L;
  icon: string;
  iconColor: string;
  cardColor: string;
  enabled: boolean;
  order: number;
  badge: L;
  featured: boolean;
};

type SkillsForm = {
  heading: L;
  subtitle: L;
  overline: L;
  itemsWrapper: Record<string, unknown> | null;
  skills: SkillRow[];
};

type ProcessStepForm = {
  icon: string;
  title: L;
  description: L;
};

type ProcessForm = {
  heading: L;
  subtitle: L;
  overline: L;
  steps: ProcessStepForm[];
};

type PricingForm = {
  heading: L;
  yearlyDiscount: number;
  tiers: PricingTier[];
};

type BlogForm = {
  heading: L;
  overline: L;
  postsLimit: number;
};

type FaqForm = {
  heading: L;
  subtitle: L;
  title: L;
};

type ContactSubject = { label: L };
type ContactForm = {
  heading: L;
  subtitle: L;
  responseTime: L;
  subjects: ContactSubject[];
};

type SeoHomeForm = {
  title: L;
  description: L;
  ogImage: string;
  canonical: string;
  robots: string;
  jsonLd: unknown | null;
};

type TestimonialsForm = {
  displayMode: "grid" | "carousel";
  rawMeta: Record<string, unknown>;
};

const API_SECTIONS = new Set<HomeAdminSection>([
  "hero",
  "social_proof",
  "metrics",
  "skills",
  "process",
  "pricing",
  "testimonials",
  "blog",
  "faq",
  "contact",
]);

function isApiSection(k: TabKey): k is HomeAdminSection {
  return API_SECTIONS.has(k as HomeAdminSection);
}

function newId(): string {
  return `id_${Math.random().toString(36).slice(2, 11)}`;
}

function normalizeMetricsItems(raw: unknown): MetricItem[] {
  if (isRecord(raw) && Array.isArray(raw.items)) {
    return normalizeMetricsItems(raw.items);
  }
  if (!Array.isArray(raw)) return [];
  return raw.map((row, i) => {
    const o = isRecord(row) ? row : {};
    const numeric =
      typeof o.numeric === "number"
        ? o.numeric
        : typeof o.number === "number"
          ? o.number
          : Number.parseInt(String(o.value ?? o.number ?? "0"), 10) || 0;
    return {
      id: typeof o.id === "string" ? o.id : `m${i + 1}`,
      prefix: typeof o.prefix === "string" ? o.prefix : undefined,
      suffix: typeof o.suffix === "string" ? o.suffix : "+",
      numeric,
      label: asL(o.label),
      description:
        o.description && isRecord(o.description)
          ? asL(o.description)
          : undefined,
      icon: typeof o.icon === "string" ? o.icon : undefined,
    };
  });
}

function metricsToPayload(items: MetricItem[]): Record<string, unknown> {
  return { items };
}

function parseSocialProofForm(raw: unknown): SocialProofForm {
  if (!isRecord(raw)) {
    return { title: emptyL(), count: 0, items: [] };
  }
  const count =
    typeof raw.count === "number"
      ? raw.count
      : typeof raw.trustedCount === "number"
        ? raw.trustedCount
        : 0;
  const title = asL(raw.title ?? raw.headline);
  const itemsRaw = Array.isArray(raw.items)
    ? raw.items
    : Array.isArray(raw.clients)
      ? raw.clients
      : [];
  const items: SocialProofClientRow[] = itemsRaw.map((row) => {
    const o = isRecord(row) ? row : {};
    const name = asL(o.name);
    const logo =
      typeof o.logo === "string"
        ? o.logo
        : typeof o.logo_url === "string"
          ? o.logo_url
          : "";
    return {
      name,
      logo,
      logo_url: logo,
      url: typeof o.url === "string" ? o.url : "",
    };
  });
  return { title, count, items };
}

function mapSkillFromUnknown(row: unknown, index: number): SkillRow {
  const o = isRecord(row) ? row : {};
  const id =
    typeof o.id === "string" ? o.id : String((o.id as number | undefined) ?? newId());
  return {
    id,
    title: asL(o.title),
    description: asL(o.description),
    icon: typeof o.icon === "string" ? o.icon : "💡",
    iconColor: typeof o.iconColor === "string" ? o.iconColor : "#6366f1",
    cardColor: typeof o.cardColor === "string" ? o.cardColor : "#f9fafb",
    enabled: typeof o.enabled === "boolean" ? o.enabled : true,
    order: typeof o.order === "number" ? o.order : index,
    badge: asL(o.badge),
    featured: !!o.featured,
  };
}

function parseSkillsForm(raw: unknown): SkillsForm {
  const heading = emptyL();
  const subtitle = emptyL();
  const overline = emptyL();
  if (!isRecord(raw)) {
    return { heading, subtitle, overline, itemsWrapper: null, skills: [] };
  }
  const h = asL(raw.heading);
  const s = asL(raw.subtitle);
  const o = asL(raw.overline);
  const itemsVal = raw.items;
  if (Array.isArray(itemsVal)) {
    return {
      heading: h.az || h.en || h.ru ? h : heading,
      subtitle: s.az || s.en || s.ru ? s : subtitle,
      overline: o.az || o.en || o.ru ? o : overline,
      itemsWrapper: null,
      skills: itemsVal.map(mapSkillFromUnknown),
    };
  }
  if (isRecord(itemsVal) && Array.isArray(itemsVal.skills)) {
    return {
      heading: h.az || h.en || h.ru ? h : heading,
      subtitle: s.az || s.en || s.ru ? s : subtitle,
      overline: o.az || o.en || o.ru ? o : overline,
      itemsWrapper: itemsVal as Record<string, unknown>,
      skills: (itemsVal.skills as unknown[]).map(mapSkillFromUnknown),
    };
  }
  return {
    heading: h.az || h.en || h.ru ? h : heading,
    subtitle: s.az || s.en || s.ru ? s : subtitle,
    overline: o.az || o.en || o.ru ? o : overline,
    itemsWrapper: null,
    skills: [],
  };
}

function skillsToItemsPayload(form: SkillsForm): unknown {
  const mapped = form.skills.map((sk, i) => ({
    id: sk.id,
    title: sk.title,
    description: sk.description,
    icon: sk.icon,
    iconColor: sk.iconColor,
    cardColor: sk.cardColor,
    enabled: sk.enabled,
    order: sk.featured ? 0 : sk.order || i + 1,
    badge:
      sk.badge.az || sk.badge.en || sk.badge.ru
        ? sk.badge
        : undefined,
    featured: sk.featured,
  }));
  const sorted = [...mapped].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });
  const cleaned = sorted.map(({ featured: _f, ...rest }) => rest);
  if (form.itemsWrapper && typeof form.itemsWrapper === "object") {
    return { ...form.itemsWrapper, skills: cleaned };
  }
  return { skills: cleaned };
}

function parseProcessForm(raw: unknown): ProcessForm {
  if (!isRecord(raw)) {
    return { heading: emptyL(), subtitle: emptyL(), overline: emptyL(), steps: [] };
  }
  const stepsRaw = Array.isArray(raw.steps) ? raw.steps : [];
  const steps: ProcessStepForm[] = stepsRaw.map((s) => {
    const o = isRecord(s) ? s : {};
    const desc =
      o.description && isRecord(o.description)
        ? asL(o.description)
        : asL(o.desc);
    return {
      icon: typeof o.icon === "string" ? o.icon : "📌",
      title: asL(o.title),
      description: desc,
    };
  });
  return {
    heading: asL(raw.heading),
    subtitle: asL(raw.subtitle),
    overline: asL(raw.overline),
    steps,
  };
}

function processStepsToPayload(steps: ProcessStepForm[]): unknown[] {
  return steps.map((s, idx) => ({
    icon: s.icon,
    title: s.title,
    description: s.description,
    order: idx,
    enabled: true,
  }));
}

/** Client-safe subset of `normalizePricingDoc` (avoids importing server config). */
function normalizePricingTiersVal(tiersVal: unknown): {
  tiers: PricingTier[];
  yearlyDiscount: number;
} {
  if (Array.isArray(tiersVal) && tiersVal.length > 0) {
    return { tiers: tiersVal as PricingTier[], yearlyDiscount: 0.2 };
  }
  if (
    isRecord(tiersVal) &&
    Array.isArray(tiersVal.tiers) &&
    tiersVal.tiers.length > 0
  ) {
    return {
      tiers: tiersVal.tiers as PricingTier[],
      yearlyDiscount:
        typeof tiersVal.yearlyDiscount === "number"
          ? tiersVal.yearlyDiscount
          : 0.2,
    };
  }
  return { tiers: [], yearlyDiscount: 0.2 };
}

function parsePricingForm(raw: unknown): PricingForm {
  if (!isRecord(raw)) {
    return { heading: emptyL(), yearlyDiscount: 0.2, tiers: [] };
  }
  const { tiers, yearlyDiscount } = normalizePricingTiersVal(raw.tiers);
  return {
    heading: asL(raw.heading),
    yearlyDiscount,
    tiers,
  };
}

function parseBlogForm(raw: unknown): BlogForm {
  if (!isRecord(raw)) {
    return { heading: emptyL(), overline: emptyL(), postsLimit: 3 };
  }
  const pl = raw.postsLimit;
  const postsLimit =
    typeof pl === "number" && pl >= 1 && pl <= 12 ? Math.floor(pl) : 3;
  return {
    heading: asL(raw.heading),
    overline: asL(raw.overline),
    postsLimit,
  };
}

function parseFaqForm(raw: unknown): FaqForm {
  if (!isRecord(raw)) {
    return { heading: emptyL(), subtitle: emptyL(), title: emptyL() };
  }
  return {
    heading: asL(raw.heading),
    subtitle: asL(raw.subtitle),
    title: asL(raw.title),
  };
}

function parseContactForm(raw: unknown): ContactForm {
  if (!isRecord(raw)) {
    return {
      heading: emptyL(),
      subtitle: emptyL(),
      responseTime: emptyL(),
      subjects: [],
    };
  }
  const subj = Array.isArray(raw.subjects) ? raw.subjects : [];
  const subjects: ContactSubject[] = subj.map((row) => {
    const o = isRecord(row) ? row : {};
    if (isRecord(o.label)) {
      return { label: asL(o.label) };
    }
    const t = typeof o.label === "string" ? o.label : "";
    return { label: { az: t, en: t, ru: t } };
  });
  return {
    heading: asL(raw.heading),
    subtitle: asL(raw.subtitle),
    responseTime: asL(raw.responseTime),
    subjects,
  };
}

function parseTestimonialsForm(raw: unknown): TestimonialsForm {
  const base = isRecord(raw) ? { ...raw } : {};
  const displayMode = base.displayMode === "grid" ? "grid" : "carousel";
  return { displayMode, rawMeta: base };
}

function parseHeroForm(raw: unknown): {
  name: L;
  roles: { az: string[]; en: string[]; ru: string[] };
  bio: L;
  photo: string;
  stats: HeroStatRow[];
  availability: HeroAvailability;
  cta: HeroCtaRow[];
  floatingCards: HeroFloatRow[];
} {
  if (!isRecord(raw)) {
    return {
      name: emptyL(),
      roles: { az: [], en: [], ru: [] },
      bio: emptyL(),
      photo: "",
      stats: [],
      availability: { status: "open", text: emptyL() },
      cta: [],
      floatingCards: [],
    };
  }
  const name = asL(raw.name);
  const bio = asL(raw.bio);
  const photo = typeof raw.photo === "string" ? raw.photo : "";
  
  let roles = { az: [] as string[], en: [] as string[], ru: [] as string[] };
  if (isRecord(raw.roles)) {
    const r = raw.roles as Record<string, unknown>;
    roles = {
      az: Array.isArray(r.az) ? r.az.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean) : [],
      en: Array.isArray(r.en) ? r.en.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean) : [],
      ru: Array.isArray(r.ru) ? r.ru.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean) : [],
    };
  } else if (Array.isArray(raw.roles)) {
    const arr = (raw.roles as unknown[]).map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean);
    roles = { az: arr, en: arr, ru: arr };
  }
  const stats: HeroStatRow[] = Array.isArray(raw.stats)
    ? (raw.stats as unknown[]).map((row) => {
        const o = isRecord(row) ? row : {};
        const value =
          typeof o.value === "number"
            ? o.value
            : Number.parseInt(String(o.value ?? "0"), 10) || 0;
        return {
          value,
          label: asL(o.label),
          suffix: typeof o.suffix === "string" ? o.suffix : "",
        };
      })
    : [];
  let availability: HeroAvailability = {
    status: "open",
    text: emptyL(),
  };
  if (isRecord(raw.availability)) {
    const a = raw.availability as Record<string, unknown>;
    const st = a.status;
    const status =
      st === "busy" || st === "closed" ? st : ("open" as const);
    availability = {
      status,
      text: asL(a.text),
    };
  }
  const cta: HeroCtaRow[] = Array.isArray(raw.cta)
    ? (raw.cta as unknown[]).map((row) => {
        const o = isRecord(row) ? row : {};
        const styleRaw = o.style;
        const style: HeroCtaRow["style"] =
          styleRaw === "secondary" || styleRaw === "ghost" ? styleRaw : "primary";
        return {
          label: asL(o.label),
          url: typeof o.url === "string" ? o.url : "",
          style,
        };
      })
    : [];
  const floatingCards: HeroFloatRow[] = Array.isArray(raw.floatingCards)
    ? (raw.floatingCards as unknown[]).map((row) => {
        const o = isRecord(row) ? row : {};
        return {
          icon: typeof o.icon === "string" ? o.icon : "✦",
          value: asL(o.value),
          label: asL(o.label),
        };
      })
    : [];
  return {
    name,
    roles,
    bio,
    photo,
    stats,
    availability,
    cta,
    floatingCards,
  };
}

type HeroFormState = ReturnType<typeof parseHeroForm>;

export default function AdminHomeClient({
  canUpdate,
}: {
  canUpdate: boolean;
}) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<TabKey>("hero");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [loadedKey, setLoadedKey] = useState<TabKey | null>(null);

  const [hero, setHero] = useState(() => parseHeroForm({}));
  const [heroBaseline, setHeroBaseline] = useState<HeroFormState | null>(null);
  const [heroDraftPreviewToken, setHeroDraftPreviewToken] = useState<
    string | null
  >(null);
  const [social, setSocial] = useState<SocialProofForm>(() =>
    parseSocialProofForm({}),
  );
  const [metrics, setMetrics] = useState<MetricItem[]>([]);
  const [skills, setSkills] = useState<SkillsForm>(() => parseSkillsForm({}));
  const [process, setProcess] = useState<ProcessForm>(() => parseProcessForm({}));
  const [pricing, setPricing] = useState<PricingForm>(() => parsePricingForm({}));
  const [blog, setBlog] = useState<BlogForm>(() => parseBlogForm({}));
  const [faq, setFaq] = useState<FaqForm>(() => parseFaqForm({}));
  const [contact, setContact] = useState<ContactForm>(() => parseContactForm({}));
  const [testimonials, setTestimonials] = useState<TestimonialsForm>(() =>
    parseTestimonialsForm({}),
  );
  const [seo, setSeo] = useState<SeoHomeForm>(() => ({
    title: emptyL(),
    description: emptyL(),
    ogImage: "",
    canonical: "",
    robots: "index,follow",
    jsonLd: null,
  }));
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [ogModalOpen, setOgModalOpen] = useState(false);
  const [socialUploadIndex, setSocialUploadIndex] = useState<number | null>(null);
  const [skillUploadIndex, setSkillUploadIndex] = useState<number | null>(null);
  const [roleDraft, setRoleDraft] = useState("");
  const [rolesTab, setRolesTab] = useState<"az" | "en" | "ru">("az");

  const testimonialsAdminHref = "/admin/testimonials";
  const faqAdminHref = "/admin/faq";
  const seoAdminHref = "/admin/seo";

  const autoSaveLabel = useMemo(() => {
    if (dirty) return "Dəyişikliklər saxlanmayıb";
    if (lastSavedAt)
      return `Son saxlama: ${new Date(lastSavedAt).toLocaleTimeString("az-AZ")}`;
    return "Sinxron";
  }, [dirty, lastSavedAt]);

  const loadSeoHome = useCallback(async () => {
    const res = await fetch("/api/admin/seo?pageKey=home", {
      credentials: "include",
    });
    if (!res.ok) throw new Error("SEO yüklənmədi");
    const data = (await res.json()) as {
      title?: Record<string, string>;
      description?: Record<string, string>;
      ogImage?: string | null;
      canonical?: string | null;
      robots?: string;
      jsonLd?: unknown | null;
    };
    setSeo({
      title: {
        az: data.title?.az ?? "",
        en: data.title?.en ?? "",
        ru: data.title?.ru ?? "",
      },
      description: {
        az: data.description?.az ?? "",
        en: data.description?.en ?? "",
        ru: data.description?.ru ?? "",
      },
      ogImage: data.ogImage ?? "",
      canonical: data.canonical ?? "",
      robots: data.robots ?? "index,follow",
      jsonLd: data.jsonLd ?? null,
    });
  }, []);

  const loadSection = useCallback(
    async (tab: TabKey) => {
      if (tab === "seo") {
        await loadSeoHome();
        return;
      }
      if (!isApiSection(tab)) return;
      const res = await fetch(`/api/admin/home/${tab}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Yükləmə uğursuz");
      const json = (await res.json()) as { data?: unknown };
      const data = json.data;
      switch (tab) {
        case "hero": {
          const parsedHero = parseHeroForm(data);
          setHero(parsedHero);
          setHeroBaseline(structuredClone(parsedHero));
          break;
        }
        case "social_proof":
          setSocial(parseSocialProofForm(data));
          break;
        case "metrics":
          setMetrics(normalizeMetricsItems(data));
          break;
        case "skills":
          setSkills(parseSkillsForm(data));
          break;
        case "process":
          setProcess(parseProcessForm(data));
          break;
        case "pricing":
          setPricing(parsePricingForm(data));
          break;
        case "blog":
          setBlog(parseBlogForm(data));
          break;
        case "faq":
          setFaq(parseFaqForm(data));
          break;
        case "contact":
          setContact(parseContactForm(data));
          break;
        case "testimonials":
          setTestimonials(parseTestimonialsForm(data));
          break;
        default:
          break;
      }
    },
    [loadSeoHome],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadSection(activeTab);
        if (!cancelled) {
          setLoadedKey(activeTab);
          setDirty(false);
        }
      } catch {
        if (!cancelled) toast("Məlumat yüklənmədi", "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, loadSection]);

  const markDirty = useCallback(() => setDirty(true), []);

  const saveActive = useCallback(async () => {
    if (!canUpdate) {
      toast("Yalnız oxu rejimi", "error");
      return;
    }
    setSaving(true);
    try {
      if (activeTab === "seo") {
        const res = await fetch("/api/admin/seo", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pageKey: "home",
            title: seo.title,
            description: seo.description,
            ogImage: seo.ogImage.trim() || null,
            canonical: seo.canonical.trim() || null,
            robots: seo.robots.trim() || "index,follow",
            jsonLd: seo.jsonLd ?? null,
          }),
        });
        if (!res.ok) {
          const j = (await res.json().catch(() => null)) as {
            message?: string;
          } | null;
          throw new Error(j?.message ?? "SEO saxlanılmadı");
        }
        toast("SEO yadda saxlanıldı", "success");
        setLastSavedAt(Date.now());
        setDirty(false);
        return;
      }

      if (!isApiSection(activeTab)) return;

      let updates: Record<string, unknown> = {};

      switch (activeTab) {
        case "hero":
          updates = {
            name: hero.name,
            roles: hero.roles,
            bio: hero.bio,
            photo: hero.photo,
            stats: hero.stats,
            availability: hero.availability,
            cta: hero.cta,
            floatingCards: hero.floatingCards,
          };
          break;
        case "social_proof":
          updates = {
            social_proof: {
              title: social.title,
              count: social.count,
              items: social.items.map((c) => ({
                name: c.name,
                logo: c.logo || c.logo_url,
                url: c.url,
              })),
            },
          };
          break;
        case "metrics":
          updates = { "metrics.counters": metricsToPayload(metrics) };
          break;
        case "skills":
          updates = {
            heading: skills.heading,
            subtitle: skills.subtitle,
            overline: skills.overline,
            items: skillsToItemsPayload(skills),
          };
          break;
        case "process":
          updates = {
            heading: process.heading,
            subtitle: process.subtitle,
            overline: process.overline,
            steps: processStepsToPayload(process.steps),
          };
          break;
        case "pricing": {
          const tiersPayload = {
            tiers: pricing.tiers,
            yearlyDiscount: pricing.yearlyDiscount,
            currency: "€",
          };
          updates = {
            tiers: tiersPayload,
            heading: pricing.heading,
          };
          break;
        }
        case "blog":
          updates = {
            heading: blog.heading,
            overline: blog.overline,
            postsLimit: blog.postsLimit,
          };
          break;
        case "faq":
          updates = {
            heading: faq.heading,
            subtitle: faq.subtitle,
            title: faq.title,
          };
          break;
        case "contact":
          updates = {
            heading: contact.heading,
            subtitle: contact.subtitle,
            responseTime: contact.responseTime,
            subjects: contact.subjects,
          };
          break;
        case "testimonials": {
          const nextMeta = {
            ...testimonials.rawMeta,
            displayMode: testimonials.displayMode,
          };
          updates = { "testimonials.meta": nextMeta };
          break;
        }
        default:
          break;
      }

      const res = await fetch(`/api/admin/home/${activeTab}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(j?.error ?? "Saxlama uğursuz");
      }
      if (activeTab === "hero" && heroDraftPreviewToken) {
        await deletePreviewTokenClient(heroDraftPreviewToken);
        setHeroDraftPreviewToken(null);
      }
      toast("Yadda saxlanıldı", "success");
      setLastSavedAt(Date.now());
      setDirty(false);
      const json = (await res.json()) as { data?: unknown };
      if (json.data && activeTab !== "testimonials") {
        switch (activeTab) {
          case "hero": {
            const savedHero = parseHeroForm(json.data);
            setHero(savedHero);
            setHeroBaseline(structuredClone(savedHero));
            break;
          }
          case "social_proof":
            setSocial(parseSocialProofForm(json.data));
            break;
          case "metrics":
            setMetrics(normalizeMetricsItems(json.data));
            break;
          case "skills":
            setSkills(parseSkillsForm(json.data));
            break;
          case "process":
            setProcess(parseProcessForm(json.data));
            break;
          case "pricing":
            setPricing(parsePricingForm(json.data));
            break;
          case "blog":
            setBlog(parseBlogForm(json.data));
            break;
          case "faq":
            setFaq(parseFaqForm(json.data));
            break;
          case "contact":
            setContact(parseContactForm(json.data));
            break;
          default:
            break;
        }
      } else if (activeTab === "testimonials" && json.data) {
        setTestimonials(parseTestimonialsForm(json.data));
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Xəta", "error");
    } finally {
      setSaving(false);
    }
  }, [
    activeTab,
    canUpdate,
    hero,
    heroDraftPreviewToken,
    social,
    metrics,
    skills,
    process,
    pricing,
    blog,
    faq,
    contact,
    testimonials,
    seo,
    toast,
  ]);

  const addRole = useCallback(() => {
    const t = roleDraft.trim();
    if (!t) return;
    setHero((h) => ({
      ...h,
      roles: {
        ...h.roles,
        [rolesTab]: [...h.roles[rolesTab], t],
      },
    }));
    setRoleDraft("");
    markDirty();
  }, [roleDraft, markDirty, rolesTab]);

  return (
    <AdminLayout>
      <ImageUploadModal
        open={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        folder="ABOUT"
        title="Hero foto"
        onSelect={(url) => {
          setHero((h) => ({ ...h, photo: url }));
          setPhotoModalOpen(false);
          markDirty();
        }}
      />
      <ImageUploadModal
        open={ogModalOpen}
        onClose={() => setOgModalOpen(false)}
        folder="ABOUT"
        title="Open Graph şəkli"
        onSelect={(url) => {
          setSeo((s) => ({ ...s, ogImage: url }));
          setOgModalOpen(false);
          markDirty();
        }}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Ana səhifə
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
            <span
              className={
                dirty
                  ? "font-medium text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            >
              {autoSaveLabel}
            </span>
            {!canUpdate ? (
              <span className="text-gray-400">Yalnız oxu</span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-700">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === t.key
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
          {loading && loadedKey !== activeTab ? (
            <div className="py-16 text-center text-gray-500">Yüklənir...</div>
          ) : null}

          {!loading || loadedKey === activeTab ? (
            <>
              {activeTab === "hero" ? (
                <PreviewLayout
                  previewData={hero}
                  baselineData={heroBaseline ?? hero}
                  onSave={saveActive}
                  onDiscard={() => {
                    if (heroBaseline) setHero(structuredClone(heroBaseline));
                    setDirty(false);
                  }}
                  isDirty={dirty}
                  saving={saving}
                  canSave={canUpdate}
                  livePreview={{
                    section: "hero",
                    path: "",
                    getPayload: () => ({
                      name: hero.name,
                      roles: hero.roles,
                      bio: hero.bio,
                      photo: hero.photo,
                      stats: hero.stats,
                      availability: hero.availability,
                      cta: hero.cta,
                      floatingCards: hero.floatingCards,
                    }),
                    onTokenIssued: setHeroDraftPreviewToken,
                  }}
                >
                  <div className="space-y-4">
                  <LocalizedInput
                    label="Ad (localized)"
                    value={hero.name}
                    onChange={(v) => {
                      setHero((h) => ({ ...h, name: v }));
                      markDirty();
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Rol sətirləri (typewriter)
                    </label>
                    <div className="mb-2 flex gap-1 border-b border-gray-200 dark:border-gray-700">
                      {(["az", "en", "ru"] as const).map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setRolesTab(loc)}
                          className={`px-3 py-1 text-xs font-semibold uppercase transition-colors ${
                            rolesTab === loc
                              ? "border-b-2 border-primary text-primary"
                              : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          }`}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {hero.roles[rolesTab].map((r, i) => (
                        <span
                          key={`${r}-${i}`}
                          className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700"
                        >
                          {r}
                          <button
                            type="button"
                            className="text-red-500"
                            onClick={() => {
                              setHero((h) => ({
                                ...h,
                                roles: {
                                  ...h.roles,
                                  [rolesTab]: h.roles[rolesTab].filter((_, j) => j !== i),
                                },
                              }));
                              markDirty();
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={roleDraft}
                        onChange={(e) => setRoleDraft(e.target.value)}
                        placeholder="Yeni rol"
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addRole();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={addRole}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
                      >
                        Əlavə et
                      </button>
                    </div>
                  </div>
                  <LocalizedTextarea
                    label="Bio"
                    value={hero.bio}
                    onChange={(v) => {
                      setHero((h) => ({ ...h, bio: v }));
                      markDirty();
                    }}
                    rows={4}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Foto URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={hero.photo}
                        onChange={(e) => {
                          setHero((h) => ({ ...h, photo: e.target.value }));
                          markDirty();
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoModalOpen(true)}
                        className="shrink-0 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
                      >
                        Kitabxana
                      </button>
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Statistikalar
                  </h3>
                  <SortableList
                    items={hero.stats}
                    onChange={(stats) => {
                      setHero((h) => ({ ...h, stats }));
                      markDirty();
                    }}
                    createItem={() => ({
                      value: 0,
                      label: emptyL(),
                      suffix: "+",
                    })}
                    keyExtractor={(_, i) => `hs-${i}`}
                    addLabel="Stat əlavə et"
                    renderItem={(item, i) => (
                      <div className="flex flex-wrap items-end gap-3">
                        <div>
                          <label className="mb-1 block text-xs text-gray-500">
                            Dəyər
                          </label>
                          <input
                            type="number"
                            value={item.value}
                            onChange={(e) => {
                              const n = Number.parseInt(e.target.value, 10);
                              const next = [...hero.stats];
                              next[i] = {
                                ...item,
                                value: Number.isNaN(n) ? 0 : n,
                              };
                              setHero((h) => ({ ...h, stats: next }));
                              markDirty();
                            }}
                            className="w-24 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-gray-500">
                            Suffix
                          </label>
                          <input
                            type="text"
                            value={item.suffix}
                            onChange={(e) => {
                              const next = [...hero.stats];
                              next[i] = { ...item, suffix: e.target.value };
                              setHero((h) => ({ ...h, stats: next }));
                              markDirty();
                            }}
                            className="w-20 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                        <div className="min-w-[200px] flex-1">
                          <LocalizedInput
                            label="Etiket"
                            value={item.label}
                            onChange={(v) => {
                              const next = [...hero.stats];
                              next[i] = { ...item, label: v };
                              setHero((h) => ({ ...h, stats: next }));
                              markDirty();
                            }}
                          />
                        </div>
                      </div>
                    )}
                  />
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Availability
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-gray-500">
                        Status
                      </label>
                      <select
                        value={hero.availability.status}
                        onChange={(e) => {
                          const status = e.target.value as HeroAvailability["status"];
                          setHero((h) => ({
                            ...h,
                            availability: { ...h.availability, status },
                          }));
                          markDirty();
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="open">Açıq</option>
                        <option value="busy">Məşğul</option>
                        <option value="closed">Bağlı</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <LocalizedInput
                        label="Availability mətni"
                        value={hero.availability.text}
                        onChange={(v) => {
                          setHero((h) => ({
                            ...h,
                            availability: { ...h.availability, text: v },
                          }));
                          markDirty();
                        }}
                      />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    CTA
                  </h3>
                  <SortableList
                    items={hero.cta}
                    onChange={(cta) => {
                      setHero((h) => ({ ...h, cta }));
                      markDirty();
                    }}
                    createItem={() => ({
                      label: emptyL(),
                      url: "/contact",
                      style: "primary" as const,
                    })}
                    keyExtractor={(_, i) => `cta-${i}`}
                    addLabel="CTA əlavə et"
                    renderItem={(item, i) => (
                      <div className="space-y-2">
                        <LocalizedInput
                          label="Etiket"
                          value={item.label}
                          onChange={(v) => {
                            const next = [...hero.cta];
                            next[i] = { ...item, label: v };
                            setHero((h) => ({ ...h, cta: next }));
                            markDirty();
                          }}
                        />
                        <input
                          type="text"
                          value={item.url}
                          onChange={(e) => {
                            const next = [...hero.cta];
                            next[i] = { ...item, url: e.target.value };
                            setHero((h) => ({ ...h, cta: next }));
                            markDirty();
                          }}
                          placeholder="URL"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                        <select
                          value={item.style}
                          onChange={(e) => {
                            const style = e.target.value as HeroCtaRow["style"];
                            const next = [...hero.cta];
                            next[i] = { ...item, style };
                            setHero((h) => ({ ...h, cta: next }));
                            markDirty();
                          }}
                          className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                          <option value="primary">primary</option>
                          <option value="secondary">secondary</option>
                          <option value="ghost">ghost</option>
                        </select>
                      </div>
                    )}
                  />
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Üzən kartlar
                  </h3>
                  <SortableList
                    items={hero.floatingCards}
                    onChange={(floatingCards) => {
                      setHero((h) => ({ ...h, floatingCards }));
                      markDirty();
                    }}
                    createItem={() => ({
                      icon: "✦",
                      value: emptyL(),
                      label: emptyL(),
                    })}
                    keyExtractor={(_, i) => `fc-${i}`}
                    addLabel="Kart əlavə et"
                    renderItem={(item, i) => (
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={item.icon}
                          onChange={(e) => {
                            const next = [...hero.floatingCards];
                            next[i] = { ...item, icon: e.target.value };
                            setHero((h) => ({ ...h, floatingCards: next }));
                            markDirty();
                          }}
                          placeholder="icon"
                          className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                        <div className="sm:col-span-2">
                          <LocalizedInput
                            label="Dəyər"
                            value={item.value}
                            onChange={(v) => {
                              const next = [...hero.floatingCards];
                              next[i] = { ...item, value: v };
                              setHero((h) => ({ ...h, floatingCards: next }));
                              markDirty();
                            }}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <LocalizedInput
                            label="Etiket"
                            value={item.label}
                            onChange={(v) => {
                              const next = [...hero.floatingCards];
                              next[i] = { ...item, label: v };
                              setHero((h) => ({ ...h, floatingCards: next }));
                              markDirty();
                            }}
                          />
                        </div>
                      </div>
                    )}
                  />
                  </div>
                </PreviewLayout>
              ) : null}

              {activeTab === "social_proof" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Başlıq"
                    value={social.title}
                    onChange={(v) => {
                      setSocial((s) => ({ ...s, title: v }));
                      markDirty();
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Say
                    </label>
                    <input
                      type="number"
                      value={social.count}
                      onChange={(e) => {
                        const n = Number.parseInt(e.target.value, 10);
                        setSocial((s) => ({
                          ...s,
                          count: Number.isNaN(n) ? 0 : n,
                        }));
                        markDirty();
                      }}
                      className="w-40 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <SortableList
                    items={social.items}
                    onChange={(items) => {
                      setSocial((s) => ({ ...s, items }));
                      markDirty();
                    }}
                    createItem={() => ({
                      name: emptyL(),
                      logo: "",
                      url: "",
                    })}
                    keyExtractor={(_, i) => `sp-${i}`}
                    addLabel="Şirkət əlavə et"
                    renderItem={(item, i) => (
                      <div className="grid gap-2 sm:grid-cols-1 md:grid-cols-2">
                        <LocalizedInput
                          label="Ad"
                          value={item.name}
                          onChange={(v) => {
                            const next = [...social.items];
                            next[i] = { ...item, name: v };
                            setSocial((s) => ({ ...s, items: next }));
                            markDirty();
                          }}
                        />
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Logo URL</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={item.logo ?? item.logo_url ?? ""}
                              onChange={(e) => {
                                const next = [...social.items];
                                next[i] = {
                                  ...item,
                                  logo: e.target.value,
                                  logo_url: e.target.value,
                                };
                                setSocial((s) => ({ ...s, items: next }));
                                markDirty();
                              }}
                              placeholder="Logo URL"
                              className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() => setSocialUploadIndex(i)}
                              className="rounded bg-gray-200 px-3 py-1 text-sm dark:bg-gray-700 dark:text-white"
                            >
                              Yüklə
                            </button>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Sayt Linki (URL)</label>
                          <input
                            type="url"
                            value={item.url ?? ""}
                            onChange={(e) => {
                              const next = [...social.items];
                              next[i] = { ...item, url: e.target.value };
                              setSocial((s) => ({ ...s, items: next }));
                              markDirty();
                            }}
                            placeholder="Link (https://...)"
                            className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                      </div>
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "metrics" ? (
                <div className="space-y-4">
                  <SortableList
                    items={metrics}
                    onChange={(items) => {
                      setMetrics(items);
                      markDirty();
                    }}
                    createItem={() => ({
                      id: newId(),
                      numeric: 0,
                      suffix: "+",
                      label: emptyL(),
                      description: emptyL(),
                      icon: "📊",
                    })}
                    keyExtractor={(it) => it.id}
                    addLabel="Göstərici əlavə et"
                    renderItem={(item, i) => (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <IconPicker
                            value={item.icon ?? "📊"}
                            onChange={(ic) => {
                              const next = [...metrics];
                              next[i] = { ...item, icon: ic };
                              setMetrics(next);
                              markDirty();
                            }}
                          />
                          <input
                            type="text"
                            value={item.prefix ?? ""}
                            onChange={(e) => {
                              const next = [...metrics];
                              next[i] = { ...item, prefix: e.target.value };
                              setMetrics(next);
                              markDirty();
                            }}
                            placeholder="prefix"
                            className="w-20 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                          <input
                            type="number"
                            value={item.numeric}
                            onChange={(e) => {
                              const n = Number.parseFloat(e.target.value);
                              const next = [...metrics];
                              next[i] = {
                                ...item,
                                numeric: Number.isNaN(n) ? 0 : n,
                              };
                              setMetrics(next);
                              markDirty();
                            }}
                            className="w-28 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                          <input
                            type="text"
                            value={item.suffix ?? "+"}
                            onChange={(e) => {
                              const next = [...metrics];
                              next[i] = { ...item, suffix: e.target.value };
                              setMetrics(next);
                              markDirty();
                            }}
                            className="w-20 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                        <LocalizedInput
                          label="Etiket"
                          value={asL(item.label)}
                          onChange={(v) => {
                            const next = [...metrics];
                            next[i] = { ...item, label: v };
                            setMetrics(next);
                            markDirty();
                          }}
                        />
                        <LocalizedTextarea
                          label="Təsvir (optional)"
                          value={asL(item.description)}
                          onChange={(v) => {
                            const next = [...metrics];
                            next[i] = { ...item, description: v };
                            setMetrics(next);
                            markDirty();
                          }}
                          rows={2}
                        />
                      </div>
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "skills" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Overline"
                    value={skills.overline}
                    onChange={(v) => {
                      setSkills((s) => ({ ...s, overline: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Başlıq (heading)"
                    value={skills.heading}
                    onChange={(v) => {
                      setSkills((s) => ({ ...s, heading: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Alt başlıq"
                    value={skills.subtitle}
                    onChange={(v) => {
                      setSkills((s) => ({ ...s, subtitle: v }));
                      markDirty();
                    }}
                  />
                  <SortableList
                    items={skills.skills}
                    onChange={(list) => {
                      setSkills((s) => ({ ...s, skills: list }));
                      markDirty();
                    }}
                    createItem={() => ({
                      id: newId(),
                      title: emptyL(),
                      description: emptyL(),
                      icon: "💡",
                      iconColor: "#6366f1",
                      cardColor: "#f9fafb",
                      enabled: true,
                      order: skills.skills.length + 1,
                      badge: emptyL(),
                      featured: false,
                    })}
                    keyExtractor={(it) => it.id}
                    addLabel="Xidmət əlavə et"
                    renderItem={(sk, i) => (
                      <div className="space-y-2 border-b border-gray-100 pb-4 dark:border-gray-700">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300">İkon (Emoji və ya Şəkil)</label>
                            <div className="flex items-center gap-2">
                              <IconPicker
                                value={sk.icon}
                                onChange={(ic) => {
                                  const next = [...skills.skills];
                                  next[i] = { ...sk, icon: ic };
                                  setSkills((s) => ({ ...s, skills: next }));
                                  markDirty();
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => setSkillUploadIndex(i)}
                                className="rounded bg-gray-200 px-3 py-1 h-10 text-sm dark:bg-gray-700 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                              >
                                Yüklə
                              </button>
                            </div>
                          </div>
                          <label className="flex items-center gap-2 text-sm ml-4">
                            <input
                              type="checkbox"
                              checked={sk.enabled}
                              onChange={(e) => {
                                const next = [...skills.skills];
                                next[i] = { ...sk, enabled: e.target.checked };
                                setSkills((s) => ({ ...s, skills: next }));
                                markDirty();
                              }}
                            />
                            Aktiv
                          </label>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={sk.featured}
                              onChange={(e) => {
                                const next = [...skills.skills];
                                next[i] = { ...sk, featured: e.target.checked };
                                setSkills((s) => ({ ...s, skills: next }));
                                markDirty();
                              }}
                            />
                            Featured
                          </label>
                        </div>
                        <LocalizedInput
                          label="Başlıq"
                          value={sk.title}
                          onChange={(v) => {
                            const next = [...skills.skills];
                            next[i] = { ...sk, title: v };
                            setSkills((s) => ({ ...s, skills: next }));
                            markDirty();
                          }}
                        />
                        <LocalizedTextarea
                          label="Təsvir"
                          value={sk.description}
                          onChange={(v) => {
                            const next = [...skills.skills];
                            next[i] = { ...sk, description: v };
                            setSkills((s) => ({ ...s, skills: next }));
                            markDirty();
                          }}
                          rows={2}
                        />
                        <LocalizedInput
                          label="Badge"
                          value={sk.badge}
                          onChange={(v) => {
                            const next = [...skills.skills];
                            next[i] = { ...sk, badge: v };
                            setSkills((s) => ({ ...s, skills: next }));
                            markDirty();
                          }}
                        />
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={sk.iconColor}
                            onChange={(e) => {
                              const next = [...skills.skills];
                              next[i] = { ...sk, iconColor: e.target.value };
                              setSkills((s) => ({ ...s, skills: next }));
                              markDirty();
                            }}
                            placeholder="icon rəngi"
                            className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                          <input
                            type="text"
                            value={sk.cardColor}
                            onChange={(e) => {
                              const next = [...skills.skills];
                              next[i] = { ...sk, cardColor: e.target.value };
                              setSkills((s) => ({ ...s, skills: next }));
                              markDirty();
                            }}
                            placeholder="kart rəngi"
                            className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                      </div>
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "process" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Overline"
                    value={process.overline}
                    onChange={(v) => {
                      setProcess((p) => ({ ...p, overline: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Başlıq"
                    value={process.heading}
                    onChange={(v) => {
                      setProcess((p) => ({ ...p, heading: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Alt başlıq"
                    value={process.subtitle}
                    onChange={(v) => {
                      setProcess((p) => ({ ...p, subtitle: v }));
                      markDirty();
                    }}
                  />
                  <SortableList
                    items={process.steps}
                    onChange={(steps) => {
                      setProcess((p) => ({ ...p, steps }));
                      markDirty();
                    }}
                    createItem={() => ({
                      icon: "📌",
                      title: emptyL(),
                      description: emptyL(),
                    })}
                    keyExtractor={(_, i) => `st-${i}`}
                    addLabel="Addım əlavə et"
                    renderItem={(st, i) => (
                      <div className="space-y-2">
                        <IconPicker
                          value={st.icon}
                          onChange={(ic) => {
                            const next = [...process.steps];
                            next[i] = { ...st, icon: ic };
                            setProcess((p) => ({ ...p, steps: next }));
                            markDirty();
                          }}
                        />
                        <LocalizedInput
                          label="Başlıq"
                          value={st.title}
                          onChange={(v) => {
                            const next = [...process.steps];
                            next[i] = { ...st, title: v };
                            setProcess((p) => ({ ...p, steps: next }));
                            markDirty();
                          }}
                        />
                        <LocalizedTextarea
                          label="Təsvir"
                          value={st.description}
                          onChange={(v) => {
                            const next = [...process.steps];
                            next[i] = { ...st, description: v };
                            setProcess((p) => ({ ...p, steps: next }));
                            markDirty();
                          }}
                          rows={2}
                        />
                      </div>
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "pricing" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Başlıq"
                    value={pricing.heading}
                    onChange={(v) => {
                      setPricing((p) => ({ ...p, heading: v }));
                      markDirty();
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      İllik endirim (0–1, məs. 0.2 = 20%)
                    </label>
                    <input
                      type="number"
                      step={0.05}
                      min={0}
                      max={1}
                      value={pricing.yearlyDiscount}
                      onChange={(e) => {
                        const n = Number.parseFloat(e.target.value);
                        setPricing((p) => ({
                          ...p,
                          yearlyDiscount: Number.isNaN(n) ? 0 : n,
                        }));
                        markDirty();
                      }}
                      className="w-40 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Ətraflı qiymət cədvəli üçün tier sahələri JSON ilə uyğun saxlanılır;
                    əsas sahələri redaktə edin.
                  </p>
                  <SortableList
                    items={pricing.tiers}
                    onChange={(tiers) => {
                      setPricing((p) => ({ ...p, tiers }));
                      markDirty();
                    }}
                    createItem={() =>
                      ({
                        id: newId(),
                        name: emptyL(),
                        description: emptyL(),
                        priceMonthly: 0,
                        priceYearly: 0,
                        features: [],
                        cta: emptyL(),
                        ctaUrl: "#contact",
                        highlighted: false,
                      }) as PricingTier
                    }
                    keyExtractor={(t) => t.id}
                    addLabel="Paket əlavə et"
                    renderItem={(tier, ti) => (
                      <div className="space-y-2 border-b border-gray-100 pb-4 dark:border-gray-700">
                        <LocalizedInput
                          label="Ad"
                          value={asL(tier.name)}
                          onChange={(v) => {
                            const next = [...pricing.tiers];
                            next[ti] = { ...tier, name: v };
                            setPricing((p) => ({ ...p, tiers: next }));
                            markDirty();
                          }}
                        />
                        <LocalizedTextarea
                          label="Təsvir"
                          value={asL(tier.description)}
                          onChange={(v) => {
                            const next = [...pricing.tiers];
                            next[ti] = { ...tier, description: v };
                            setPricing((p) => ({ ...p, tiers: next }));
                            markDirty();
                          }}
                          rows={2}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-xs text-gray-500">
                              Aylıq qiymət
                            </label>
                            <input
                              type="number"
                              value={tier.priceMonthly ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                const next = [...pricing.tiers];
                                next[ti] = {
                                  ...tier,
                                  priceMonthly:
                                    v === "" ? null : Number.parseInt(v, 10),
                                };
                                setPricing((p) => ({ ...p, tiers: next }));
                                markDirty();
                              }}
                              className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs text-gray-500">
                              İllik qiymət
                            </label>
                            <input
                              type="number"
                              value={tier.priceYearly ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                const next = [...pricing.tiers];
                                next[ti] = {
                                  ...tier,
                                  priceYearly:
                                    v === "" ? null : Number.parseInt(v, 10),
                                };
                                setPricing((p) => ({ ...p, tiers: next }));
                                markDirty();
                              }}
                              className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={!!tier.highlighted}
                            onChange={(e) => {
                              const next = [...pricing.tiers];
                              next[ti] = { ...tier, highlighted: e.target.checked };
                              setPricing((p) => ({ ...p, tiers: next }));
                              markDirty();
                            }}
                          />
                          Vurğulanmış
                        </label>
                        <p className="text-xs text-gray-400">
                          Xüsusiyyətlər siyahısı: mövcud JSON saxlanılır (
                          {tier.features?.length ?? 0} sətir).
                        </p>
                      </div>
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "testimonials" ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Rəy məzmununu idarə etmək üçün{" "}
                    <Link
                      href={testimonialsAdminHref}
                      className="text-primary underline"
                    >
                      Rəylər admin
                    </Link>
                    .
                  </p>
                  <div>
                    <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Göstərim rejimi
                    </span>
                    <label className="mr-4 inline-flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="tm"
                        checked={testimonials.displayMode === "grid"}
                        onChange={() => {
                          setTestimonials((t) => ({
                            ...t,
                            displayMode: "grid",
                          }));
                          markDirty();
                        }}
                      />
                      Grid
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="tm"
                        checked={testimonials.displayMode === "carousel"}
                        onChange={() => {
                          setTestimonials((t) => ({
                            ...t,
                            displayMode: "carousel",
                          }));
                          markDirty();
                        }}
                      />
                      Carousel
                    </label>
                  </div>
                </div>
              ) : null}

              {activeTab === "blog" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Başlıq"
                    value={blog.heading}
                    onChange={(v) => {
                      setBlog((b) => ({ ...b, heading: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Overline"
                    value={blog.overline}
                    onChange={(v) => {
                      setBlog((b) => ({ ...b, overline: v }));
                      markDirty();
                    }}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Göstəriləcək post sayı (1–12)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={blog.postsLimit}
                      onChange={(e) => {
                        const n = Number.parseInt(e.target.value, 10);
                        setBlog((b) => ({
                          ...b,
                          postsLimit:
                            Number.isNaN(n) ? 3 : Math.min(12, Math.max(1, n)),
                        }));
                        markDirty();
                      }}
                      className="w-32 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              ) : null}

              {activeTab === "faq" ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Sual/cavab siyahısı üçün{" "}
                    <Link href={faqAdminHref} className="text-primary underline">
                      FAQ admin
                    </Link>
                    .
                  </p>
                  <LocalizedInput
                    label="Başlıq (heading)"
                    value={faq.heading}
                    onChange={(v) => {
                      setFaq((f) => ({ ...f, heading: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Alt başlıq"
                    value={faq.subtitle}
                    onChange={(v) => {
                      setFaq((f) => ({ ...f, subtitle: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Title (legacy)"
                    value={faq.title}
                    onChange={(v) => {
                      setFaq((f) => ({ ...f, title: v }));
                      markDirty();
                    }}
                  />
                </div>
              ) : null}

              {activeTab === "contact" ? (
                <div className="space-y-4">
                  <LocalizedInput
                    label="Başlıq"
                    value={contact.heading}
                    onChange={(v) => {
                      setContact((c) => ({ ...c, heading: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Alt başlıq"
                    value={contact.subtitle}
                    onChange={(v) => {
                      setContact((c) => ({ ...c, subtitle: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedInput
                    label="Cavab müddəti"
                    value={contact.responseTime}
                    onChange={(v) => {
                      setContact((c) => ({ ...c, responseTime: v }));
                      markDirty();
                    }}
                  />
                  <SortableList
                    items={contact.subjects}
                    onChange={(subjects) => {
                      setContact((c) => ({ ...c, subjects }));
                      markDirty();
                    }}
                    createItem={() => ({ label: emptyL() })}
                    keyExtractor={(_, i) => `sub-${i}`}
                    addLabel="Mövzu əlavə et"
                    renderItem={(sub, i) => (
                      <LocalizedInput
                        label="Mövzu etiketi"
                        value={sub.label}
                        onChange={(v) => {
                          const next = [...contact.subjects];
                          next[i] = { label: v };
                          setContact((c) => ({ ...c, subjects: next }));
                          markDirty();
                        }}
                      />
                    )}
                  />
                </div>
              ) : null}

              {activeTab === "seo" ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Əlavə səhifə SEO üçün{" "}
                    <Link href={seoAdminHref} className="text-primary underline">
                      SEO admin
                    </Link>
                    .
                  </p>
                  <LocalizedInput
                    label="Meta title"
                    value={seo.title}
                    onChange={(v) => {
                      setSeo((s) => ({ ...s, title: v }));
                      markDirty();
                    }}
                  />
                  <LocalizedTextarea
                    label="Meta description"
                    value={seo.description}
                    onChange={(v) => {
                      setSeo((s) => ({ ...s, description: v }));
                      markDirty();
                    }}
                    rows={4}
                  />
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      OG şəkil URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={seo.ogImage}
                        onChange={(e) => {
                          setSeo((s) => ({ ...s, ogImage: e.target.value }));
                          markDirty();
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setOgModalOpen(true)}
                        className="shrink-0 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
                      >
                        Kitabxana
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {activeTab !== "hero" ? (
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving || !canUpdate || loading}
                onClick={() => void saveActive()}
                className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saxlanılır..." : "Saxla"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
      {socialUploadIndex !== null && (
        <ImageUploadModal
          open={true}
          onClose={() => setSocialUploadIndex(null)}
          onSelect={(url) => {
            const next = [...social.items];
            next[socialUploadIndex] = {
              ...next[socialUploadIndex],
              logo: url,
              logo_url: url,
            };
            setSocial((s) => ({ ...s, items: next }));
            markDirty();
          }}
          folder="GENERAL"
          title="Şirkət loqosu seçin"
        />
      )}
      {skillUploadIndex !== null && (
        <ImageUploadModal
          open={true}
          onClose={() => setSkillUploadIndex(null)}
          onSelect={(url) => {
            const next = [...skills.skills];
            next[skillUploadIndex] = {
              ...next[skillUploadIndex],
              icon: url,
            };
            setSkills((s) => ({ ...s, skills: next }));
            markDirty();
          }}
          folder="GENERAL"
          title="Xidmət üçün ikon (şəkil) seçin"
        />
      )}
    </AdminLayout>
  );
}
