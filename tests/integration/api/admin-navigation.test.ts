import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockIron = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("iron-session", () => ({
  getIronSession: (...a: unknown[]) => mockIron(...a),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  getSessionUser: async () => {
    const s = await mockIron();
    return s?.adminId ? { id: s.adminId, username: s.username, role: s.role, isActive: true } : null;
  },
}));

const mockSvc = vi.hoisted(() => ({
  getNavbarConfig: vi.fn(),
  updateNavbarConfig: vi.fn(),
  getFooterConfig: vi.fn(),
  updateFooterConfig: vi.fn(),
  getNavbarForPublicAsync: vi.fn(),
  getFooterForPublicAsync: vi.fn(),
}));

vi.mock("@/lib/services/nav-footer.service", () => ({
  navFooterService: mockSvc,
}));

import { FooterConfigPatchSchema, NavbarConfigPatchSchema } from "@/lib/validations/nav-footer.schema";
import { GET as adminNavGet, PATCH as adminNavPatch } from "@/app/api/admin/navbar/route";
import { GET as adminFootGet, PATCH as adminFootPatch } from "@/app/api/admin/footer/route";
import { GET as pubNav } from "@/app/api/navbar-config/route";
import { GET as pubFoot } from "@/app/api/footer-config/route";

const ironStub = { save: async () => {}, destroy: () => {} };
function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

const sampleNavbar = {
  id: "navbar",
  logoType: "text",
  logoText: { az: "T", en: "T", ru: "T" },
  logoImageUrl: null,
  logoAlt: null,
  links: [],
  ctaLabel: { az: "C", en: "C", ru: "C" },
  ctaUrl: "/c",
  ctaStyle: "primary",
  ctaVisible: true,
  announcementActive: false,
  announcementText: { az: "", en: "", ru: "" },
  announcementUrl: null,
  announcementColor: null,
  announcementClosable: true,
  isSticky: true,
  transparentHero: true,
  updatedAt: new Date().toISOString(),
};

const sampleFooter = {
  id: "footer",
  logoType: "text",
  logoText: { az: "F", en: "F", ru: "F" },
  logoImageUrl: null,
  aboutText: { az: "", en: "", ru: "" },
  columns: [],
  socialLinks: [],
  showNewsletter: true,
  newsletterTitle: { az: "N", en: "N", ru: "N" },
  newsletterPlaceholder: { az: "E", en: "E", ru: "E" },
  copyrightText: { az: "© {year}", en: "© {year}", ru: "© {year}" },
  bottomLinks: [],
  footerStyle: "dark",
  updatedAt: new Date().toISOString(),
};

describe("admin navigation API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    Object.values(mockSvc).forEach((fn) => (fn as ReturnType<typeof vi.fn>).mockReset());
    mockSvc.updateNavbarConfig.mockImplementation((body: unknown) => {
      NavbarConfigPatchSchema.parse(body);
      return Promise.resolve(sampleNavbar as never);
    });
    mockSvc.updateFooterConfig.mockImplementation((body: unknown) => {
      FooterConfigPatchSchema.parse(body);
      return Promise.resolve(sampleFooter as never);
    });
  });

  it("GET admin navbar 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminNavGet(new NextRequest("http://localhost/api/admin/navbar"));
    expect(res.status).toBe(401);
  });

  it("GET admin navbar 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.getNavbarConfig.mockResolvedValue(sampleNavbar);
    const res = await adminNavGet(new NextRequest("http://localhost/api/admin/navbar"));
    expect(res.status).toBe(200);
  });

  it("PATCH admin navbar 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminNavPatch(
      new NextRequest("http://localhost/api/admin/navbar", {
        method: "PATCH",
        body: JSON.stringify({ ctaVisible: false }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH admin navbar 400 on invalid body", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminNavPatch(
      new NextRequest("http://localhost/api/admin/navbar", {
        method: "PATCH",
        body: JSON.stringify({ links: "not-array" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH admin navbar 200 calls service", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminNavPatch(
      new NextRequest("http://localhost/api/admin/navbar", {
        method: "PATCH",
        body: JSON.stringify({ ctaVisible: false }),
      }),
    );
    expect(res.status).toBe(200);
    expect(mockSvc.updateNavbarConfig).toHaveBeenCalled();
  });

  it("GET admin footer 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminFootGet(new NextRequest("http://localhost/api/admin/footer"));
    expect(res.status).toBe(401);
  });

  it("GET admin footer 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.getFooterConfig.mockResolvedValue(sampleFooter);
    const res = await adminFootGet(new NextRequest("http://localhost/api/admin/footer"));
    expect(res.status).toBe(200);
  });

  it("PATCH admin footer 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminFootPatch(
      new NextRequest("http://localhost/api/admin/footer", {
        method: "PATCH",
        body: JSON.stringify({ showNewsletter: false }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH admin footer 400 on invalid body", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminFootPatch(
      new NextRequest("http://localhost/api/admin/footer", {
        method: "PATCH",
        body: JSON.stringify({ columns: "bad" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH admin footer 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminFootPatch(
      new NextRequest("http://localhost/api/admin/footer", {
        method: "PATCH",
        body: JSON.stringify({ showNewsletter: false }),
      }),
    );
    expect(res.status).toBe(200);
    expect(mockSvc.updateFooterConfig).toHaveBeenCalled();
  });

  it("GET public navbar-config 200 with localization", async () => {
    mockSvc.getNavbarForPublicAsync.mockResolvedValue({
      logoType: "text",
      logoLabel: "Az",
      logoImageUrl: null,
      logoAlt: null,
      links: [],
      cta: { label: "c", url: "/", style: "primary", visible: true },
      announcement: {
        active: false,
        text: "",
        url: null,
        color: null,
        closable: true,
      },
      isSticky: true,
      transparentHero: true,
    });
    const res = await pubNav(
      new NextRequest("http://localhost/api/navbar-config?locale=az"),
    );
    expect(res.status).toBe(200);
    expect(mockSvc.getNavbarForPublicAsync).toHaveBeenCalledWith("az");
  });

  it("GET public footer-config 200 with localization", async () => {
    mockSvc.getFooterForPublicAsync.mockResolvedValue({
      logoType: "text",
      logoLabel: "F",
      logoImageUrl: null,
      about: "",
      columns: [],
      socialLinks: [],
      newsletter: { show: true, title: "t", placeholder: "p" },
      copyright: "c",
      bottomLinks: [],
      footerStyle: "dark",
    });
    const res = await pubFoot(
      new NextRequest("http://localhost/api/footer-config?locale=en"),
    );
    expect(res.status).toBe(200);
    expect(mockSvc.getFooterForPublicAsync).toHaveBeenCalledWith("en");
  });
});
