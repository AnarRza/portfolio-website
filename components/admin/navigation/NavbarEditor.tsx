/**
 * @file NavbarEditor.tsx
 * @description Full navbar admin form: logo, sortable links, CTA, announcement, behavior flags.
 *
 * WHY: Groups all navbar sections for the left editor column.
 * HOW: Controlled `NavbarConfig` state lifted in parent; JSON arrays parsed with Zod.
 * ALTERNATIVES: React Hook Form + ZodResolver (rejected: existing admin uses controlled state).
 *
 * @dependencies @prisma/client, @/components/admin/shared/*
 * @sideEffects none
 */

"use client";

import { useCallback, useState } from "react";
import type { NavbarConfig } from "@prisma/client";

import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import SortableList from "@/components/admin/shared/SortableList";
import { defaultNavLink, emptyL3, newId, type L3 } from "@/lib/admin/nav-footer-form";
import { NavLinkSchema } from "@/lib/validations/nav-footer.schema";
import type { NavLinkInput } from "@/lib/validations/nav-footer.schema";

import AnnouncementEditor from "./AnnouncementEditor";
import CtaEditor from "./CtaEditor";
import NavLinkEditor from "./NavLinkEditor";

function parseLinks(nav: NavbarConfig): NavLinkInput[] {
  const res = NavLinkSchema.array().safeParse(nav.links);
  return res.success ? res.data : [];
}

function logoTextToL3(raw: unknown): L3 {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Record<string, string>;
    return {
      az: o.az ?? "",
      en: o.en ?? "",
      ru: o.ru ?? "",
    };
  }
  return emptyL3();
}

type Props = {
  nav: NavbarConfig;
  setNav: React.Dispatch<React.SetStateAction<NavbarConfig>>;
};

export default function NavbarEditor({ nav, setNav }: Props) {
  const [imgOpen, setImgOpen] = useState(false);
  const links = parseLinks(nav);
  const logoL = logoTextToL3(nav.logoText);

  const patch = useCallback((partial: Partial<NavbarConfig>) => {
    setNav((n) => ({ ...n, ...partial }));
  }, [setNav]);

  const setLinks = useCallback(
    (next: NavLinkInput[]) => {
      patch({ links: next as unknown as NavbarConfig["links"] });
    },
    [patch],
  );

  const ctaL: L3 = logoTextToL3(nav.ctaLabel);

  const annL = logoTextToL3(nav.announcementText);

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Logo</h2>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={nav.logoType === "text"}
              onChange={() => patch({ logoType: "text" })}
            />
            Mətn
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={nav.logoType === "image"}
              onChange={() => patch({ logoType: "image" })}
            />
            Şəkil
          </label>
        </div>
        {nav.logoType === "text" ? (
          <LocalizedInput
            label="Logo mətni"
            value={logoL}
            onChange={(v) => patch({ logoText: v as unknown as NavbarConfig["logoText"] })}
          />
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              onClick={() => setImgOpen(true)}
            >
              {nav.logoImageUrl ? "Şəkli dəyiş" : "Şəkil seç"}
            </button>
            {nav.logoImageUrl ? (
              <p className="truncate text-xs text-gray-500">{nav.logoImageUrl}</p>
            ) : null}
            <ImageUploadModal
              open={imgOpen}
              onClose={() => setImgOpen(false)}
              folder="GENERAL"
              onSelect={(url) => {
                patch({ logoImageUrl: url });
                setImgOpen(false);
              }}
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Logo alt (SEO)
          </label>
          <input
            type="text"
            value={nav.logoAlt ?? ""}
            onChange={(e) => patch({ logoAlt: e.target.value || null })}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Keçidlər</h2>
        {links.length === 0 ? (
          <p className="text-sm text-gray-500">Hələ link yoxdur — aşağıdan əlavə edin.</p>
        ) : null}
        <SortableList<NavLinkInput>
          items={links}
          onChange={setLinks}
          keyExtractor={(item) => item.id}
          createItem={() => ({ ...defaultNavLink(), id: newId("nav") })}
          addLabel="Yeni link"
          renderItem={(item, index) => (
            <NavLinkEditor
              link={item}
              onChange={(next) => {
                const cp = [...links];
                cp[index] = next;
                setLinks(cp);
              }}
            />
          )}
        />
      </section>

      <CtaEditor
        visible={nav.ctaVisible}
        onVisible={(v) => patch({ ctaVisible: v })}
        label={ctaL}
        onLabel={(v) => patch({ ctaLabel: v as unknown as NavbarConfig["ctaLabel"] })}
        url={nav.ctaUrl ?? ""}
        onUrl={(v) => patch({ ctaUrl: v || null })}
        style={(nav.ctaStyle as "primary" | "secondary" | "ghost") || "primary"}
        onStyle={(v) => patch({ ctaStyle: v })}
      />

      <AnnouncementEditor
        active={nav.announcementActive}
        onActive={(v) => patch({ announcementActive: v })}
        text={annL}
        onText={(v) => patch({ announcementText: v as unknown as NavbarConfig["announcementText"] })}
        url={nav.announcementUrl ?? ""}
        onUrl={(v) => patch({ announcementUrl: v || null })}
        color={nav.announcementColor}
        onColor={(v) => patch({ announcementColor: v })}
        closable={nav.announcementClosable}
        onClosable={(v) => patch({ announcementClosable: v })}
      />

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Davranış</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={nav.isSticky}
            onChange={(e) => patch({ isSticky: e.target.checked })}
          />
          Sticky navbar
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={nav.transparentHero}
            onChange={(e) => patch({ transparentHero: e.target.checked })}
          />
          Hero-da şəffaf (scroll ilə solid)
        </label>
      </section>
    </div>
  );
}
