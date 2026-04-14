/**
 * @file NavigationWorkspace.tsx
 * @description Client shell: Navbar/Footer tabs, dirty tracking, dual PATCH save, scaled previews.
 *
 * WHY: Server page only fetches Prisma rows; all interaction stays client-side.
 * HOW: Local state + `buildPublicNavbarDto` / `buildPublicFooterDto` for preview; `useToast` on save.
 * ALTERNATIVES: React Query mutations (rejected: not used in sibling admin settings).
 *
 * @dependencies @prisma/client, @/components/layout/AdminLayout, @/lib/nav-footer/public-dto
 * @sideEffects fetch PATCH to admin APIs
 */

"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FooterConfig, NavbarConfig } from "@prisma/client";

import AdminLayout from "@/components/layout/AdminLayout";
import FooterEditor from "@/components/admin/navigation/FooterEditor";
import FooterPreview from "@/components/admin/navigation/FooterPreview";
import NavbarEditor from "@/components/admin/navigation/NavbarEditor";
import NavbarPreview from "@/components/admin/navigation/NavbarPreview";
import { useToast } from "@/components/ToastProvider";
import { buildPublicFooterDto, buildPublicNavbarDto } from "@/lib/nav-footer/public-dto";

type Tab = "navbar" | "footer";

type Props = {
  initialNavbar: NavbarConfig;
  initialFooter: FooterConfig;
};

function stable(v: unknown): string {
  return JSON.stringify(v);
}

export default function NavigationWorkspace({ initialNavbar, initialFooter }: Props) {
  const pathname = usePathname();
  const { toast } = useToast();
  const baseNav = useRef(stable(initialNavbar));
  const baseFoot = useRef(stable(initialFooter));

  const [nav, setNav] = useState<NavbarConfig>(() =>
    JSON.parse(JSON.stringify(initialNavbar)) as NavbarConfig,
  );
  const [foot, setFoot] = useState<FooterConfig>(() =>
    JSON.parse(JSON.stringify(initialFooter)) as FooterConfig,
  );
  const [tab, setTab] = useState<Tab>("navbar");

  const selectTab = useCallback((next: Tab) => {
    setTab(next);
    if (typeof window === "undefined") return;
    const hash = next === "footer" ? "#footer" : "#navbar";
    const url = `${pathname}${hash}`;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("hashchange"));
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyHash = () => {
      const h = window.location.hash;
      if (h === "#footer") setTab("footer");
      else setTab("navbar");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);
  const [previewLocale, setPreviewLocale] = useState<"az" | "en" | "ru">("az");
  const [previewSurface, setPreviewSurface] = useState<"light" | "dark">("dark");
  const [saving, setSaving] = useState(false);

  const navDirty = stable(nav) !== baseNav.current;
  const footDirty = stable(foot) !== baseFoot.current;
  const dirty = navDirty || footDirty;

  const navPreview = useMemo(
    () => buildPublicNavbarDto(nav, previewLocale),
    [nav, previewLocale],
  );
  const footPreview = useMemo(
    () => buildPublicFooterDto(foot, previewLocale),
    [foot, previewLocale],
  );

  const saveAll = useCallback(async () => {
    setSaving(true);
    try {
      if (navDirty) {
        const res = await fetch("/api/admin/navbar", {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nav),
        });
        if (!res.ok) {
          toast("Navbar saxlanılmadı", "error");
          setSaving(false);
          return;
        }
        const next = (await res.json()) as NavbarConfig;
        setNav(next);
        baseNav.current = stable(next);
      }
      if (footDirty) {
        const res = await fetch("/api/admin/footer", {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(foot),
        });
        if (!res.ok) {
          toast("Footer saxlanılmadı", "error");
          setSaving(false);
          return;
        }
        const next = (await res.json()) as FooterConfig;
        setFoot(next);
        baseFoot.current = stable(next);
      }
      toast("Yadda saxlanıldı", "success");
    } catch {
      toast("Şəbəkə xətası", "error");
    } finally {
      setSaving(false);
    }
  }, [nav, foot, navDirty, footDirty, toast]);

  return (
    <AdminLayout>
      <div className="space-y-4">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-100/95 py-3 backdrop-blur dark:border-gray-700 dark:bg-gray-900/95">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Naviqasiya</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Navbar və footer konfiqurasiyası
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dirty ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
                Saxlanmayıb
              </span>
            ) : null}
            <button
              type="button"
              disabled={saving || !dirty}
              onClick={() => void saveAll()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saxlanılır…" : "Saxla"}
            </button>
          </div>
        </div>

        <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
          {(
            [
              { key: "navbar", label: "Navbar" },
              { key: "footer", label: "Footer" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => selectTab(t.key)}
              className={`px-4 py-2 text-sm font-medium ${
                tab === t.key
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {tab === "navbar" ? (
              <NavbarEditor nav={nav} setNav={setNav} />
            ) : (
              <FooterEditor foot={foot} setFoot={setFoot} />
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-gray-500">Preview</span>
                <div className="flex gap-1">
                  {(["az", "en", "ru"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setPreviewLocale(l)}
                      className={`rounded px-2 py-0.5 text-xs font-bold ${
                        previewLocale === l ? "bg-primary text-white" : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  {(["dark", "light"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPreviewSurface(m)}
                      className={`rounded px-2 py-0.5 text-xs font-bold capitalize ${
                        previewSurface === m ? "bg-primary text-white" : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div
                className="max-h-[70vh] overflow-auto rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-950"
                style={{ transform: "scale(0.92)", transformOrigin: "top center" }}
              >
                <div className="w-[108%] origin-top">
                  {tab === "navbar" ? (
                    <NavbarPreview data={navPreview} surface={previewSurface} />
                  ) : (
                    <FooterPreview data={footPreview} surface={previewSurface} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
