/**
 * Resolves admin breadcrumb trail + default public-site preview targets from pathname.
 * Dynamic editors (blog slug, case study slug) override preview via AdminChromeContext.
 */

export type AdminBreadcrumbItem = {
  label: string;
  /** Admin href including locale prefix, e.g. /az/admin/hero */
  href: string;
};

export type AdminPreviewTarget = {
  /** Public path without locale, e.g. /blog/foo */
  path: string;
  /** Hash only, e.g. #hero */
  section?: string;
};

export type AdminChromeResolved = {
  breadcrumbs: AdminBreadcrumbItem[];
  preview: AdminPreviewTarget | null;
};

const LOCALE_RE = /^(az|en|ru)$/;

function joinAdminHref(locale: string, segments: string[]): string {
  if (segments.length === 0) return `/${locale}/admin`;
  return `/${locale}/admin/${segments.join("/")}`;
}

/**
 * @param pathname next/navigation pathname, e.g. /az/admin/blog/xxx/edit
 */
export function resolveAdminChrome(
  pathname: string | null,
): AdminChromeResolved | null {
  if (!pathname) return null;
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  const locale = parts[0];
  if (!LOCALE_RE.test(locale)) return null;
  if (parts[1] !== "admin") return null;

  const segs = parts.slice(2);
  const href = (s: string[]) => joinAdminHref(locale, s);

  const base: AdminBreadcrumbItem = {
    label: "Admin Panel",
    href: href([]),
  };

  if (segs.length === 0) {
    return {
      breadcrumbs: [base],
      preview: { path: "/" },
    };
  }

  const [a, b, c] = [segs[0], segs[1], segs[2]];

  if (a === "login" || a === "unauthorized") return null;

  if (a === "dashboard") {
    return {
      breadcrumbs: [base, { label: "Dashboard", href: href(["dashboard"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "home") {
    return {
      breadcrumbs: [base, { label: "Ana Səhifə", href: href(["home"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "hero") {
    return {
      breadcrumbs: [base, { label: "Hero", href: href(["hero"]) }],
      preview: { path: "/", section: "#hero" },
    };
  }

  if (a === "about") {
    return {
      breadcrumbs: [base, { label: "Haqqımda", href: href(["about"]) }],
      preview: { path: "/about" },
    };
  }

  if (a === "blog") {
    if (b === "new") {
      return {
        breadcrumbs: [
          base,
          { label: "Blog", href: href(["blog"]) },
          { label: "Yeni yazı", href: href(["blog", "new"]) },
        ],
        preview: { path: "/blog" },
      };
    }
    if (b && c === "edit") {
      return {
        breadcrumbs: [
          base,
          { label: "Blog", href: href(["blog"]) },
          { label: "Yazı redaktəsi", href: href(["blog", b, "edit"]) },
        ],
        preview: null,
      };
    }
    return {
      breadcrumbs: [base, { label: "Blog", href: href(["blog"]) }],
      preview: { path: "/blog" },
    };
  }

  if (a === "case-studies") {
    if (b === "new") {
      return {
        breadcrumbs: [
          base,
          { label: "Case Studies", href: href(["case-studies"]) },
          { label: "Yeni keis", href: href(["case-studies", "new"]) },
        ],
        preview: { path: "/case-studies" },
      };
    }
    if (b && c === "edit") {
      return {
        breadcrumbs: [
          base,
          { label: "Case Studies", href: href(["case-studies"]) },
          { label: "Keis redaktəsi", href: href(["case-studies", b, "edit"]) },
        ],
        preview: null,
      };
    }
    return {
      breadcrumbs: [base, { label: "Case Studies", href: href(["case-studies"]) }],
      preview: { path: "/case-studies" },
    };
  }

  if (a === "testimonials") {
    return {
      breadcrumbs: [base, { label: "Rəylər", href: href(["testimonials"]) }],
      preview: { path: "/", section: "#testimonials" },
    };
  }

  if (a === "leads") {
    return {
      breadcrumbs: [base, { label: "Leads", href: href(["leads"]) }],
      preview: { path: "/contact" },
    };
  }

  if (a === "newsletter") {
    return {
      breadcrumbs: [base, { label: "Newsletter", href: href(["newsletter"]) }],
      preview: { path: "/", section: "#blog-preview" },
    };
  }

  if (a === "settings" && b === "navigation") {
    return {
      breadcrumbs: [
        base,
        { label: "Ayarlar", href: href(["settings"]) },
        { label: "Naviqasiya", href: href(["settings", "navigation"]) },
      ],
      preview: { path: "/" },
    };
  }

  if (a === "settings" && !b) {
    return {
      breadcrumbs: [base, { label: "Ayarlar", href: href(["settings"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "settings" && b === "profile") {
    return {
      breadcrumbs: [
        base,
        { label: "Ayarlar", href: href(["settings"]) },
        { label: "Profil", href: href(["settings", "profile"]) },
      ],
      preview: { path: "/" },
    };
  }

  if (a === "settings" && b === "team") {
    return {
      breadcrumbs: [
        base,
        { label: "Ayarlar", href: href(["settings"]) },
        { label: "Komanda", href: href(["settings", "team"]) },
      ],
      preview: { path: "/" },
    };
  }

  if (a === "settings" && b === "webhooks") {
    return {
      breadcrumbs: [
        base,
        { label: "Ayarlar", href: href(["settings"]) },
        { label: "Webhooks", href: href(["settings", "webhooks"]) },
      ],
      preview: { path: "/" },
    };
  }

  if (a === "settings" && b === "gdpr") {
    return {
      breadcrumbs: [
        base,
        { label: "Ayarlar", href: href(["settings"]) },
        { label: "GDPR", href: href(["settings", "gdpr"]) },
      ],
      preview: { path: "/" },
    };
  }

  if (a === "analytics") {
    return {
      breadcrumbs: [base, { label: "Analitika", href: href(["analytics"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "cv-builder") {
    return {
      breadcrumbs: [base, { label: "CV Builder", href: href(["cv-builder"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "skills") {
    return {
      breadcrumbs: [base, { label: "Bacarıqlar", href: href(["skills"]) }],
      preview: { path: "/", section: "#services" },
    };
  }

  if (a === "projects") {
    return {
      breadcrumbs: [base, { label: "Layihələr", href: href(["projects"]) }],
      preview: { path: "/", section: "#projects" },
    };
  }

  if (a === "selected-works") {
    return {
      breadcrumbs: [base, { label: "Seçilmiş İşlər", href: href(["selected-works"]) }],
      preview: { path: "/", section: "#works" },
    };
  }

  if (a === "faq") {
    return {
      breadcrumbs: [base, { label: "FAQ", href: href(["faq"]) }],
      preview: { path: "/", section: "#faq" },
    };
  }

  if (a === "media") {
    return {
      breadcrumbs: [base, { label: "Media", href: href(["media"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "blog-settings") {
    return {
      breadcrumbs: [base, { label: "Blog səhifəsi", href: href(["blog-settings"]) }],
      preview: { path: "/blog" },
    };
  }

  if (a === "contact-config") {
    return {
      breadcrumbs: [
        base,
        { label: "Əlaqə Ayarları", href: href(["contact-config"]) },
      ],
      preview: { path: "/contact" },
    };
  }

  if (a === "seo") {
    return {
      breadcrumbs: [base, { label: "SEO", href: href(["seo"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "marketing") {
    return {
      breadcrumbs: [base, { label: "Marketing", href: href(["marketing"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "audit-log") {
    return {
      breadcrumbs: [base, { label: "Audit log", href: href(["audit-log"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "email-settings") {
    return {
      breadcrumbs: [base, { label: "Email ayarları", href: href(["email-settings"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "contacts") {
    return {
      breadcrumbs: [base, { label: "Kontaktlar", href: href(["contacts"]) }],
      preview: { path: "/contact" },
    };
  }

  if (a === "contact-submissions") {
    return {
      breadcrumbs: [
        base,
        { label: "Mesajlar", href: href(["contact-submissions"]) },
      ],
      preview: { path: "/contact" },
    };
  }

  if (a === "blog-content") {
    return {
      breadcrumbs: [base, { label: "Blog məzmunu", href: href(["blog-content"]) }],
      preview: { path: "/blog" },
    };
  }

  if (a === "education") {
    return {
      breadcrumbs: [base, { label: "Təhsil", href: href(["education"]) }],
      preview: { path: "/about" },
    };
  }

  if (a === "experience") {
    return {
      breadcrumbs: [base, { label: "Təcrübə", href: href(["experience"]) }],
      preview: { path: "/about" },
    };
  }

  if (a === "footer-config") {
    return {
      breadcrumbs: [base, { label: "Footer", href: href(["footer-config"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "navbar") {
    return {
      breadcrumbs: [base, { label: "Navbar", href: href(["navbar"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "slider") {
    return {
      breadcrumbs: [base, { label: "Slider", href: href(["slider"]) }],
      preview: { path: "/" },
    };
  }

  if (a === "login" && b === "2fa") {
    return null;
  }

  const tail = segs[segs.length - 1] ?? a;
  const human =
    tail.length > 0
      ? tail.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase())
      : "Admin";

  return {
    breadcrumbs: [
      base,
      {
        label: human,
        href: href(segs),
      },
    ],
    preview: { path: "/" },
  };
}

export function buildPublicSiteUrl(
  locale: string,
  target: AdminPreviewTarget,
): string {
  const path = target.path.startsWith("/") ? target.path : `/${target.path}`;
  const hash =
    target.section && target.section.length > 0
      ? target.section.startsWith("#")
        ? target.section
        : `#${target.section}`
      : "";
  return `/${locale}${path}${hash}`;
}
