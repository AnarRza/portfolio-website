/**
 * @file FooterEditor.tsx
 * @description Footer admin: logo, about, columns (max 4), socials, newsletter, copyright, bottom links, style.
 *
 * WHY: Mirrors Prisma `FooterConfig` JSON fields with localized controls.
 * HOW: Zod-safeParse when reading arrays from `Json` fields.
 * ALTERNATIVES: Single mega-form (rejected: same rationale as navbar).
 *
 * @dependencies @prisma/client, shared admin inputs, sub-editors
 * @sideEffects none
 */

"use client";

import { useCallback, useState } from "react";
import type { FooterConfig } from "@prisma/client";
import { z } from "zod";

import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import SortableList from "@/components/admin/shared/SortableList";
import {
  defaultFooterColumn,
  defaultFooterLink,
  emptyL3,
  newId,
  type L3,
} from "@/lib/admin/nav-footer-form";
import { cn } from "@/lib/cn";
import { FooterColumnSchema, FooterLinkSchema } from "@/lib/validations/nav-footer.schema";
import type { FooterColumnInput, FooterLinkInput } from "@/lib/validations/nav-footer.schema";

import FooterColumnEditor from "./FooterColumnEditor";
import SocialLinksEditor, { type SocialDraft } from "./SocialLinksEditor";

function toL3(raw: unknown): L3 {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Record<string, string>;
    return { az: o.az ?? "", en: o.en ?? "", ru: o.ru ?? "" };
  }
  return emptyL3();
}

function parseColumns(raw: unknown): FooterColumnInput[] {
  const res = FooterColumnSchema.array().max(4).safeParse(raw);
  return res.success ? res.data : [];
}

function parseBottom(raw: unknown): FooterLinkInput[] {
  const res = FooterLinkSchema.array().safeParse(raw);
  return res.success ? res.data : [];
}

const socialZ = z.array(
  z.object({
    id: z.string(),
    platform: z.string(),
    icon: z.string(),
    url: z.string(),
  }),
);

function parseSocial(raw: unknown): SocialDraft[] {
  const res = socialZ.safeParse(raw);
  if (!res.success) return [];
  return res.data.map((s, idx) => ({
    id: s.id && s.id.length > 0 ? s.id : `soc-${idx}`,
    platform: s.platform,
    icon: s.icon,
    url: s.url,
  }));
}

type Props = {
  foot: FooterConfig;
  setFoot: React.Dispatch<React.SetStateAction<FooterConfig>>;
};

export default function FooterEditor({ foot, setFoot }: Props) {
  const [imgOpen, setImgOpen] = useState(false);
  const patch = useCallback((partial: Partial<FooterConfig>) => {
    setFoot((f) => ({ ...f, ...partial }));
  }, [setFoot]);

  const columns = parseColumns(foot.columns);
  const bottom = parseBottom(foot.bottomLinks);
  const socials = parseSocial(foot.socialLinks);

  const setColumns = (next: FooterColumnInput[]) =>
    patch({ columns: next as unknown as FooterConfig["columns"] });
  const setBottom = (next: FooterLinkInput[]) =>
    patch({ bottomLinks: next as unknown as FooterConfig["bottomLinks"] });
  const setSocials = (next: SocialDraft[]) =>
    patch({ socialLinks: next as unknown as FooterConfig["socialLinks"] });

  const logoL = toL3(foot.logoText);

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Logo + haqqımda</h2>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={foot.logoType === "text"}
              onChange={() => patch({ logoType: "text" })}
            />
            Mətn
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={foot.logoType === "image"}
              onChange={() => patch({ logoType: "image" })}
            />
            Şəkil
          </label>
        </div>
        {foot.logoType === "text" ? (
          <LocalizedInput
            label="Logo mətni"
            value={logoL}
            onChange={(v) => patch({ logoText: v as unknown as FooterConfig["logoText"] })}
          />
        ) : (
          <div>
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              onClick={() => setImgOpen(true)}
            >
              {foot.logoImageUrl ? "Şəkli dəyiş" : "Şəkil seç"}
            </button>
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
        <LocalizedTextarea
          label="Qısa haqqımda"
          value={toL3(foot.aboutText)}
          onChange={(v) => patch({ aboutText: v as unknown as FooterConfig["aboutText"] })}
          rows={4}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Sütunlar (max 4)</h2>
        </div>
        <SortableList<FooterColumnInput>
          items={columns}
          onChange={setColumns}
          keyExtractor={(c) => c.id}
          createItem={() => ({ ...defaultFooterColumn(), id: newId("col") })}
          addLabel="Sütun əlavə et"
          disableAdd={columns.length >= 4}
          renderItem={(col, index) => (
            <FooterColumnEditor
              column={col}
              onChange={(next) => {
                const cp = [...columns];
                cp[index] = next;
                setColumns(cp);
              }}
            />
          )}
        />
        {columns.length >= 4 ? (
          <p className="text-xs text-amber-600">Maksimum 4 sütun.</p>
        ) : null}
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Sosial şəbəkələr</h2>
        <SocialLinksEditor items={socials} onChange={setSocials} />
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Newsletter</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={foot.showNewsletter}
            onChange={(e) => patch({ showNewsletter: e.target.checked })}
          />
          Göstər
        </label>
        {foot.showNewsletter ? (
          <div className="space-y-3">
            <LocalizedInput
              label="Başlıq"
              value={toL3(foot.newsletterTitle)}
              onChange={(v) =>
                patch({ newsletterTitle: v as unknown as FooterConfig["newsletterTitle"] })
              }
            />
            <LocalizedInput
              label="Placeholder"
              value={toL3(foot.newsletterPlaceholder)}
              onChange={(v) =>
                patch({
                  newsletterPlaceholder: v as unknown as FooterConfig["newsletterPlaceholder"],
                })
              }
            />
          </div>
        ) : null}
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Alt hissə</h2>
        <LocalizedInput
          label="Copyright ({year} dəstəklənir)"
          value={toL3(foot.copyrightText)}
          onChange={(v) => patch({ copyrightText: v as unknown as FooterConfig["copyrightText"] })}
        />
        <SortableList<FooterLinkInput>
          items={bottom}
          onChange={setBottom}
          keyExtractor={(i) => i.id}
          createItem={() => ({ ...defaultFooterLink(), id: newId("bl") })}
          addLabel="Alt link əlavə et"
          renderItem={(item, index) => (
            <div className="space-y-2">
              <LocalizedInput
                label="Etiket"
                value={{
                  az: item.labelAz,
                  en: item.labelEn ?? "",
                  ru: item.labelRu ?? "",
                }}
                onChange={(v) => {
                  const cp = [...bottom];
                  cp[index] = {
                    ...item,
                    labelAz: v.az,
                    labelEn: v.en || undefined,
                    labelRu: v.ru || undefined,
                  };
                  setBottom(cp);
                }}
              />
              <input
                type="text"
                value={item.url}
                onChange={(e) => {
                  const cp = [...bottom];
                  cp[index] = { ...item, url: e.target.value };
                  setBottom(cp);
                }}
                className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          )}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Görünüş</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["dark", "light", "brand"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => patch({ footerStyle: s })}
              className={cn(
                "rounded-xl border-2 p-3 text-left text-sm font-semibold capitalize transition",
                foot.footerStyle === s
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-gray-200 dark:border-gray-600",
                s === "dark" && "bg-[#0A0F1E] text-white",
                s === "light" && "bg-slate-50 text-slate-900",
                s === "brand" && "bg-[var(--color-primary,#7c3aed)] text-white",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
