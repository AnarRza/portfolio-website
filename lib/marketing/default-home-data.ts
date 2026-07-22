

import type { CaseStudiesFile } from "@/lib/case-studies/types";

type L = { az: string; en: string; ru: string };

export type SocialProofClient = {
  name: string | Partial<L>;
  logoText?: string | Partial<L>;
  brandColor?: string;
  color?: string;
  /** Alias of `logo` from CMS */
  logo_url?: string;
  logo?: string;
  url?: string;
};

export type SocialProofPayload = {
  trustedCount?: number;
  headline?: Partial<L>;
  /** Preferred heading key from admin home */
  title?: Partial<L>;
  clients: SocialProofClient[];
};

export type MetricItem = {
  id: string;
  prefix?: string;
  numeric: number;
  suffix?: string;
  label: Partial<L>;
  description?: Partial<L>;
  icon?: string;
};

export type ProcessStep = {
  number?: number;
  icon?: string;
  title: Partial<L>;
  description: Partial<L>;
  enabled?: boolean;
  order?: number;
};

export type ProcessDoc = {
  overline?: Partial<L>;
  title?: Partial<L>;
  subtitle?: Partial<L>;
  steps: ProcessStep[];
};

export type FeatureRow = { az: string; en: string; ru: string; included: boolean };

export type PricingTier = {
  id: string;
  name: Partial<L>;
  description: Partial<L>;
  priceMonthly: number | null;
  priceYearly: number | null;
  customLabel?: Partial<L>;
  features: FeatureRow[];
  cta: Partial<L>;
  ctaUrl?: string;
  highlighted?: boolean;
  badge?: Partial<L>;
};

export type PricingDoc = {
  tiers: PricingTier[];
  yearlyDiscount?: number;
  currency?: string;
  heading?: Partial<L>;
  guarantee?: Partial<L>;
};

export type NewsletterPopupConfig = {
  enabled?: boolean;
  title?: Partial<L>;
  subtitle?: Partial<L>;
  placeholder?: Partial<L>;
  button?: Partial<L>;
  dismiss?: Partial<L>;
  delayMs?: number;
};

export const DEFAULT_SOCIAL_PROOF: SocialProofPayload = {
  trustedCount: 24,
  headline: {
    az: "24+ şirkət etibar edir",
    en: "Trusted by 24+ companies",
    ru: "Нам доверяют 24+ компаний",
  },
  clients: [
    { name: "Google", logoText: "Google", brandColor: "#4285F4" },
    { name: "Meta", logoText: "Meta", brandColor: "#0668E1" },
    { name: "Spotify", logoText: "Spotify", brandColor: "#1DB954" },
    { name: "Airbnb", logoText: "airbnb", brandColor: "#FF5A5F" },
    { name: "Stripe", logoText: "stripe", brandColor: "#635BFF" },
    { name: "Notion", logoText: "Notion", brandColor: "#000000" },
  ],
};

export const DEFAULT_METRICS_HOME: { items: MetricItem[] } = {
  items: [
    {
      id: "projects",
      numeric: 500,
      suffix: "+",
      label: {
        az: "Tamamlanan layihə",
        en: "Projects completed",
        ru: "Завершённых проектов",
      },
    },
    {
      id: "revenue",
      prefix: "€",
      numeric: 2,
      suffix: "M+",
      label: {
        az: "Müştəri gəliri artımı",
        en: "Client revenue growth",
        ru: "Рост доходов клиентов",
      },
    },
    {
      id: "satisfaction",
      numeric: 98,
      suffix: "%",
      label: {
        az: "Müştəri məmnuniyyəti",
        en: "Client satisfaction",
        ru: "Удовлетворённость",
      },
    },
    {
      id: "years",
      numeric: 5,
      suffix: "+",
      label: {
        az: "İl təcrübə",
        en: "Years experience",
        ru: "Лет опыта",
      },
    },
  ],
};

export const DEFAULT_PROCESS: ProcessDoc = {
  overline: { az: "PROSES", en: "PROCESS", ru: "ПРОЦЕСС" },
  title: { az: "Necə işləyirəm?", en: "How I work", ru: "Как я работаю" },
  subtitle: {
    az: "Şəffaf addımlar, ölçülən nəticələr.",
    en: "Clear steps. Measurable outcomes.",
    ru: "Понятные этапы и метрики.",
  },
  steps: [
    {
      icon: "🔍",
      title: { az: "Analiz", en: "Analysis", ru: "Анализ" },
      description: {
        az: "Biznesinizi və rəqibləri araşdırıram.",
        en: "Research your business and competitors.",
        ru: "Изучаю бизнес и конкурентов.",
      },
    },
    {
      icon: "📋",
      title: { az: "Strategiya", en: "Strategy", ru: "Стратегия" },
      description: {
        az: "Fərdi plan hazırlayıram.",
        en: "Build a tailored plan.",
        ru: "Готовлю индивидуальный план.",
      },
    },
    {
      icon: "🚀",
      title: { az: "İcra", en: "Execution", ru: "Реализация" },
      description: {
        az: "Planı həyata keçiririk.",
        en: "Execute campaigns and workflows.",
        ru: "Запускаем работу по плану.",
      },
    },
    {
      icon: "📊",
      title: { az: "Ölçmə", en: "Measurement", ru: "Измерение" },
      description: {
        az: "Nəticələri izləyirik.",
        en: "Track KPIs and reporting.",
        ru: "Отслеживаем KPI и отчёты.",
      },
    },
    {
      icon: "🔄",
      title: { az: "Optimallaşdırma", en: "Optimization", ru: "Оптимизация" },
      description: {
        az: "Davamlı yaxşılaşdırırıq.",
        en: "Iterate based on data.",
        ru: "Постоянно улучшаем по данным.",
      },
    },
  ],
};

export const DEFAULT_PRICING: PricingDoc = {
  yearlyDiscount: 0.2,
  currency: "€",
  tiers: [
    {
      id: "starter",
      name: { az: "Starter", en: "Starter", ru: "Стартер" },
      description: {
        az: "Kiçik bizneslər üçün.",
        en: "For small businesses.",
        ru: "Для малого бизнеса.",
      },
      priceMonthly: 499,
      priceYearly: 399,
      features: [
        { az: "SEO audit", en: "SEO audit", ru: "SEO аудит", included: true },
        {
          az: "Aylıq hesabat",
          en: "Monthly report",
          ru: "Ежемесячный отчёт",
          included: true,
        },
        {
          az: "Email marketinq",
          en: "Email marketing",
          ru: "Email-маркетинг",
          included: false,
        },
      ],
      cta: { az: "Başla", en: "Get started", ru: "Начать" },
      ctaUrl: "#contact",
      highlighted: false,
    },
    {
      id: "professional",
      name: { az: "Professional", en: "Professional", ru: "Профи" },
      description: {
        az: "Böyüməyə hazır bizneslər.",
        en: "For growing teams.",
        ru: "Для растущих команд.",
      },
      priceMonthly: 999,
      priceYearly: 799,
      features: [
        {
          az: "Starter-dəki hər şey",
          en: "Everything in Starter",
          ru: "Всё из Стартера",
          included: true,
        },
        {
          az: "Kontent marketinq",
          en: "Content marketing",
          ru: "Контент-маркетинг",
          included: true,
        },
        {
          az: "Sosial media",
          en: "Social media",
          ru: "Соцсети",
          included: true,
        },
        {
          az: "Reklam kampaniyaları",
          en: "Ad campaigns",
          ru: "Реклама",
          included: true,
        },
      ],
      cta: { az: "Başla", en: "Get started", ru: "Начать" },
      ctaUrl: "#contact",
      highlighted: true,
      badge: { az: "Ən populyar", en: "Most popular", ru: "Популярный" },
    },
    {
      id: "enterprise",
      name: { az: "Enterprise", en: "Enterprise", ru: "Корпоративный" },
      description: {
        az: "Böyük komandalar üçün.",
        en: "For large organizations.",
        ru: "Для крупных компаний.",
      },
      priceMonthly: null,
      priceYearly: null,
      customLabel: {
        az: "Fərdi",
        en: "Custom",
        ru: "Индивидуально",
      },
      features: [
        {
          az: "Professional-dakı hər şey",
          en: "Everything in Professional",
          ru: "Всё из Профи",
          included: true,
        },
        {
          az: "Xüsusi strategiya",
          en: "Custom strategy",
          ru: "Индивидуальная стратегия",
          included: true,
        },
        {
          az: "Prioritet dəstək",
          en: "Priority support",
          ru: "Приоритетная поддержка",
          included: true,
        },
        {
          az: "Həftəlik görüşlər",
          en: "Weekly syncs",
          ru: "Еженедельные встречи",
          included: true,
        },
      ],
      cta: { az: "Əlaqə saxla", en: "Contact us", ru: "Связаться" },
      ctaUrl: "#contact",
      highlighted: false,
    },
  ],
};

export const DEFAULT_NEWSLETTER_POPUP: NewsletterPopupConfig = {
  enabled: true,
  title: {
    az: "Həftəlik marketinq məsləhətləri",
    en: "Weekly marketing insights",
    ru: "Еженедельные инсайты",
  },
  subtitle: {
    az: "Qısa, faydalı məzmun — spam yoxdur.",
    en: "Short, actionable content — no spam.",
    ru: "Коротко и по делу — без спама.",
  },
  placeholder: {
    az: "E-poçt ünvanınız",
    en: "Your email",
    ru: "Ваш email",
  },
  button: { az: "Abunə ol", en: "Subscribe", ru: "Подписаться" },
  dismiss: { az: "Xeyr, təşəkkür", en: "No thanks", ru: "Нет, спасибо" },
  delayMs: 30000,
};

/** FAQ when `faq.items` missing in DB */
export const DEFAULT_FAQ_ITEMS = [
  {
    id: 1,
    category: "services" as const,
    question: {
      az: "Hansı marketinq kanalları ilə işləyirsiniz?",
      en: "Which marketing channels do you work with?",
      ru: "С какими каналами вы работаете?",
    },
    answer: {
      az: "SEO, kontent, ödənişli reklam, sosial media, email və analitika.",
      en: "SEO, content, paid ads, social, email, and analytics.",
      ru: "SEO, контент, реклама, соцсети, email и аналитика.",
    },
    enabled: true,
    order: 1,
  },
  {
    id: 2,
    category: "timelines" as const,
    question: {
      az: "Layihə müddəti nə qədər olur?",
      en: "How long does an engagement take?",
      ru: "Сколько длится проект?",
    },
    answer: {
      az: "Audit 2–4 həftə; tam icra adətən 8–12 həftə və ya retainer.",
      en: "Audits 2–4 weeks; full execution often 8–12 weeks or retainer.",
      ru: "Аудит 2–4 недели; полный цикл 8–12 недель или retainer.",
    },
    enabled: true,
    order: 2,
  },
  {
    id: 3,
    category: "payment" as const,
    question: {
      az: "Ödəniş necə aparılır?",
      en: "How does billing work?",
      ru: "Как происходит оплата?",
    },
    answer: {
      az: "Layihə üzrə mərhələli və ya aylıq retainer faktura.",
      en: "Milestone invoices or monthly retainer.",
      ru: "По этапам или ежемесячный retainer.",
    },
    enabled: true,
    order: 3,
  },
];

export const DEFAULT_FAQ_TITLE: Partial<L> = {
  az: "Tez-tez Soruşulanlar",
  en: "Frequently Asked Questions",
  ru: "Часто задаваемые вопросы",
};

export const DEFAULT_FAQ_SUBTITLE: Partial<L> = {
  az: "Marketinq və əməkdaşlıq haqqında qısa cavablar.",
  en: "Quick answers on marketing and working together.",
  ru: "Краткие ответы о маркетинге и сотрудничестве.",
};

export const DEFAULT_CASE_STUDIES: CaseStudiesFile = {
  overline: { az: "CASE STUDY", en: "CASE STUDIES", ru: "КЕЙСЫ" },
  title: { az: "Nəticə ilə sübut", en: "Proven outcomes", ru: "Доказанные результаты" },
  subtitle: {
    az: "Hər layihə üçün problem, həll və ölçülən nəticələr.",
    en: "Challenge, solution, and measurable results for every engagement.",
    ru: "Задача, решение и метрики по каждому проекту.",
  },
  cases: [
    {
      slug: "b2b-saas-organic-growth",
      featured: true,
      filter: "seo",
      clientName: {
        az: "Northwind Analytics",
        en: "Northwind Analytics",
        ru: "Northwind Analytics",
      },
      industry: { az: "B2B SaaS", en: "B2B SaaS", ru: "B2B SaaS" },
      challenge: {
        az: "Orqanik trafik 18 aydır staqnasiya etmişdi; blog strukturu zəif idi.",
        en: "Organic traffic had stalled for 18 months; blog architecture was weak.",
        ru: "Органический трафик не рос 18 месяцев; слабая структура блога.",
      },
      solution: {
        az: "Texniki SEO, mövzu klasterləri, internal linkinq və GA4 funnel.",
        en: "Technical SEO, topic clusters, internal linking, and GA4 funnel fixes.",
        ru: "Технический SEO, кластеры тем, перелинковка, воронки GA4.",
      },
      results: [
        {
          az: "+127% orqanik trafik (3 ay)",
          en: "+127% organic traffic in 3 months",
          ru: "+127% органики за 3 мес.",
        },
        {
          az: "−32% CPC (brand)",
          en: "−32% CPC on brand",
          ru: "−32% CPC на бренд",
        },
      ],
      tools: ["GA4", "GSC", "SEMrush", "Screaming Frog"],
      coverImage:
        "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1200&h=675&fit=crop",
      excerpt: {
        az: "B2B SaaS üçün SEO və kontent strategiyası ilə sıçrayış.",
        en: "How we rebuilt SEO and content for a B2B SaaS breakout.",
        ru: "Как мы перезапустили SEO для B2B SaaS.",
      },
    },
    {
      slug: "ecommerce-paid-social",
      featured: false,
      filter: "paid_ads",
      clientName: {
        az: "Globex Retail",
        en: "Globex Retail",
        ru: "Globex Retail",
      },
      industry: { az: "E-ticarət", en: "E‑commerce", ru: "E-commerce" },
      challenge: {
        az: "CPA yüksək, kreativ yorğunluğu, zəif retargeting.",
        en: "High CPA, creative fatigue, weak retargeting.",
        ru: "Высокий CPA, усталость креативов, слабый ретаргетинг.",
      },
      solution: {
        az: "Meta Advantage+ strukturu, UGC kreativlər, katalog feed optimallaşdırması.",
        en: "Meta Advantage+ structure, UGC creatives, catalog feed optimization.",
        ru: "Advantage+, UGC, оптимизация фида каталога.",
      },
      results: [
        { az: "2.4x ROAS", en: "2.4x ROAS improvement", ru: "2.4x ROAS" },
        {
          az: "€45K əlavə gəlir (90 gün)",
          en: "€45,000 incremental revenue (90 days)",
          ru: "€45K доп. выручки",
        },
      ],
      tools: ["Meta Ads", "Shopify", "Triple Whale"],
      coverImage:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=450&fit=crop",
      excerpt: {
        az: "Paid social ilə ROAS və gəlir artımı.",
        en: "Scaling paid social with stronger ROAS.",
        ru: "Масштабирование paid social.",
      },
    },
    {
      slug: "newsletter-growth",
      featured: false,
      filter: "email",
      clientName: {
        az: "Umbrella Media",
        en: "Umbrella Media",
        ru: "Umbrella Media",
      },
      industry: { az: "Media", en: "Media", ru: "Медиа" },
      challenge: {
        az: "Açılma dərəcəsi düşürdü, segmentasiya yox idi.",
        en: "Open rates declined; no lifecycle segmentation.",
        ru: "Падение открываемости, нет сегментации.",
      },
      solution: {
        az: "Lifecycle axınları, A/B mövzu xətləri, reaktivasiya kampaniyası.",
        en: "Lifecycle flows, A/B subject lines, re-engagement series.",
        ru: "Lifecycle-цепочки, A/B темы, реактивация.",
      },
      results: [
        { az: "+41% açılma", en: "+41% open rate", ru: "+41% открытий" },
        { az: "+18% klik", en: "+18% CTR", ru: "+18% CTR" },
      ],
      tools: ["Klaviyo", "GA4", "SparkPost"],
      coverImage:
        "https://images.unsplash.com/photo-1557200134-90327ee9fafa?w=800&h=450&fit=crop",
      excerpt: {
        az: "Email kanalının yenidən qurulması.",
        en: "Rebuilding the email channel for growth.",
        ru: "Перезапуск email-канала.",
      },
    },
  ],
};
