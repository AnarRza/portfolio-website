

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import PreviewLayout from "@/components/admin/shared/PreviewLayout";
import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import IconPicker from "@/components/admin/shared/IconPicker";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import PercentageSlider from "@/components/admin/shared/PercentageSlider";
import SortableList from "@/components/admin/shared/SortableList";
import { deletePreviewTokenClient } from "@/lib/preview/delete-preview-token";

type L = { az: string; en: string; ru: string };
const emptyL = (): L => ({ az: "", en: "", ru: "" });

const TABS = [
  { key: "hero", label: "Hero & Bio" },
  { key: "value_props", label: "Value Props" },
  { key: "skills", label: "Skills" },
  { key: "achievements", label: "Achievements" },
  { key: "timeline", label: "Timeline" },
  { key: "philosophy", label: "Philosophy" },
  { key: "tools", label: "Tools" },
  { key: "certifications", label: "Sertifikatlar" },
  { key: "education", label: "Təhsil" },
  { key: "languages", label: "Dillər" },
  { key: "press", label: "Media" },
  { key: "faq", label: "FAQ" },
  { key: "booking", label: "Booking" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function AdminAboutPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("hero");
  const [data, setData] = useState<Record<string, unknown>>({});
  const [aboutHeroBaseline, setAboutHeroBaseline] = useState<unknown>(null);
  const [aboutDraftPreviewToken, setAboutDraftPreviewToken] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch("/api/admin/about")
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => {
        const rec = d as Record<string, unknown>;
        setData(rec);
        if ("hero" in rec && rec.hero !== undefined) {
          setAboutHeroBaseline(structuredClone(rec.hero));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = useCallback(
    async (key: TabKey) => {
      setSaving(true);
      setMsg("");
      try {
        const res = await fetch("/api/admin/about", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, value: data[key] }),
        });
        if (res.ok && key === "hero") {
          if (aboutDraftPreviewToken) {
            await deletePreviewTokenClient(aboutDraftPreviewToken);
            setAboutDraftPreviewToken(null);
          }
          setAboutHeroBaseline(structuredClone(data.hero));
          setDirty(false);
        }
        setMsg(res.ok ? "Yadda saxlanıldı ✅" : "Xəta baş verdi ❌");
      } catch {
        setMsg("Xəta baş verdi ❌");
      } finally {
        setSaving(false);
        setTimeout(() => setMsg(""), 3000);
      }
    },
    [aboutDraftPreviewToken, data],
  );

  const update = useCallback(
    (key: TabKey, value: unknown) => {
      setData((prev) => ({ ...prev, [key]: value }));
      setDirty(true);
    },
    [],
  );

  const currentHero = data.hero;

  const saveHero = useCallback(async () => {
    await save("hero");
  }, [save]);

  const heroBaselineForDiff = useMemo(
    () => aboutHeroBaseline ?? currentHero,
    [aboutHeroBaseline, currentHero],
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center text-lg">
          Yüklənir...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Haqqımda səhifəsi
          </h1>
          {msg ? (
            <span className="text-sm font-medium">{msg}</span>
          ) : null}
        </div>

        {/* Tabs */}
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

        {/* Tab content */}
        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
          {activeTab === "hero" && (
            <PreviewLayout
              previewData={currentHero}
              baselineData={heroBaselineForDiff}
              onSave={saveHero}
              onDiscard={() => {
                if (aboutHeroBaseline !== null) {
                  setData((prev) => ({
                    ...prev,
                    hero: structuredClone(aboutHeroBaseline) as typeof prev.hero,
                  }));
                }
                setDirty(false);
              }}
              isDirty={dirty}
              saving={saving}
              canSave
              livePreview={{
                section: "about",
                path: "/about",
                getPayload: () => ({ hero: currentHero }),
                onTokenIssued: setAboutDraftPreviewToken,
              }}
            >
              <HeroTab
                value={data.hero as HeroData | undefined}
                onChange={(v) => update("hero", v)}
              />
            </PreviewLayout>
          )}
          {activeTab === "value_props" && (
            <ValuePropsTab
              value={data.value_props as ValueProp[] | undefined}
              onChange={(v) => update("value_props", v)}
            />
          )}
          {activeTab === "skills" && (
            <SkillsTab
              value={data.skills as SkillsData | undefined}
              onChange={(v) => update("skills", v)}
            />
          )}
          {activeTab === "achievements" && (
            <AchievementsTab
              value={data.achievements as Achievement[] | undefined}
              onChange={(v) => update("achievements", v)}
            />
          )}
          {activeTab === "timeline" && (
            <TimelineTab
              value={data.timeline as TimelineItem[] | undefined}
              onChange={(v) => update("timeline", v)}
            />
          )}
          {activeTab === "philosophy" && (
            <PhilosophyTab
              value={data.philosophy as PhilosophyData | undefined}
              onChange={(v) => update("philosophy", v)}
            />
          )}
          {activeTab === "tools" && (
            <ToolsTab
              value={data.tools as ToolItem[] | undefined}
              onChange={(v) => update("tools", v)}
            />
          )}
          {activeTab === "certifications" && (
            <CertificationsTab
              value={data.certifications as CertItem[] | undefined}
              onChange={(v) => update("certifications", v)}
            />
          )}
          {activeTab === "education" && (
            <EducationTab
              value={data.education as EduItem[] | undefined}
              onChange={(v) => update("education", v)}
            />
          )}
          {activeTab === "languages" && (
            <LanguagesTab
              value={data.languages as LangItem[] | undefined}
              onChange={(v) => update("languages", v)}
            />
          )}
          {activeTab === "press" && (
            <PressTab
              value={data.press as PressItem[] | undefined}
              onChange={(v) => update("press", v)}
            />
          )}
          {activeTab === "faq" && (
            <AboutFaqTab
              value={data.faq as FaqItem[] | undefined}
              onChange={(v) => update("faq", v)}
            />
          )}
          {activeTab === "booking" && (
            <BookingTab
              value={data.booking as BookingData | undefined}
              onChange={(v) => update("booking", v)}
            />
          )}

          {activeTab !== "hero" ? (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => void save(activeTab)}
                className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saxlanılır..." : "Yadda saxla"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </AdminLayout>
  );
}

/* ──────── Hero Tab ──────── */

type HeroStat = { number: string; label: L };
type HeroData = {
  headline: L;
  subtitle: L;
  bio: L;
  cv_url: string;
  image: string;
  stats: HeroStat[];
  availability_status?: "open" | "limited" | "closed";
  availability_text?: L;
};

function HeroTab({
  value,
  onChange,
}: {
  value: HeroData | undefined;
  onChange: (v: HeroData) => void;
}) {
  const d: HeroData = value ?? {
    headline: emptyL(),
    subtitle: emptyL(),
    bio: emptyL(),
    cv_url: "",
    image: "",
    stats: [],
  };

  const set = (patch: Partial<HeroData>) => onChange({ ...d, ...patch });

  return (
    <div className="space-y-4">
      <LocalizedInput label="Headline" value={d.headline} onChange={(v) => set({ headline: v })} />
      <LocalizedInput label="Subtitle" value={d.subtitle} onChange={(v) => set({ subtitle: v })} />
      <LocalizedTextarea label="Bio" value={d.bio} onChange={(v) => set({ bio: v })} rows={4} />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Image URL</label>
          <input type="text" value={d.image} onChange={(e) => set({ image: e.target.value })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">CV URL</label>
          <input type="text" value={d.cv_url} onChange={(e) => set({ cv_url: e.target.value })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
        </div>
      </div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Availability</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-xs text-gray-500">Status</label>
          <select value={d.availability_status ?? "open"} onChange={(e) => set({ availability_status: e.target.value as HeroData["availability_status"] })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white">
            <option value="open">🟢 Açıq</option>
            <option value="limited">🟡 Məhdud</option>
            <option value="closed">🔴 Dolu</option>
          </select>
        </div>
        <div className="col-span-2">
          <LocalizedInput label="Availability text" value={d.availability_text ?? emptyL()} onChange={(v) => set({ availability_text: v })} placeholder="Yeni layihələr üçün açıqam" />
        </div>
      </div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Stats</h3>
      <SortableList
        items={d.stats}
        onChange={(stats) => set({ stats })}
        createItem={() => ({ number: "", label: emptyL() })}
        keyExtractor={(_, i) => `stat-${i}`}
        addLabel="Stat əlavə et"
        renderItem={(item, i) => (
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={item.number}
              onChange={(e) => {
                const next = [...d.stats];
                next[i] = { ...item, number: e.target.value };
                set({ stats: next });
              }}
              placeholder="50+"
              className="w-20 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <div className="flex-1">
              <LocalizedInput label="" value={item.label} onChange={(v) => {
                const next = [...d.stats];
                next[i] = { ...item, label: v };
                set({ stats: next });
              }} placeholder="Label" />
            </div>
          </div>
        )}
      />
    </div>
  );
}

/* ──────── Value Props Tab ──────── */

type ValueProp = { icon: string; title: L; desc: L };

function ValuePropsTab({
  value,
  onChange,
}: {
  value: ValueProp[] | undefined;
  onChange: (v: ValueProp[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ icon: "🎯", title: emptyL(), desc: emptyL() })}
      keyExtractor={(_, i) => `vp-${i}`}
      addLabel="Value prop əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <IconPicker label="Icon" value={item.icon} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, icon: v };
            onChange(next);
          }} />
          <LocalizedInput label="Title" value={item.title} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, title: v };
            onChange(next);
          }} />
          <LocalizedTextarea label="Description" value={item.desc} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, desc: v };
            onChange(next);
          }} rows={2} />
        </div>
      )}
    />
  );
}

/* ──────── Skills Tab ──────── */

type HardSkill = { name: L; percent: number };
type SoftSkill = { icon: string; name: L };
type SkillsData = { hard: HardSkill[]; soft: SoftSkill[] };

function SkillsTab({
  value,
  onChange,
}: {
  value: SkillsData | undefined;
  onChange: (v: SkillsData) => void;
}) {
  const d: SkillsData = value ?? { hard: [], soft: [] };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">Hard Skills</h3>
        <SortableList
          items={d.hard}
          onChange={(hard) => onChange({ ...d, hard })}
          createItem={() => ({ name: emptyL(), percent: 50 })}
          keyExtractor={(_, i) => `hs-${i}`}
          addLabel="Hard skill əlavə et"
          renderItem={(item, i) => (
            <div className="space-y-2">
              <LocalizedInput label="Name" value={item.name} onChange={(v) => {
                const next = [...d.hard];
                next[i] = { ...item, name: v };
                onChange({ ...d, hard: next });
              }} />
              <PercentageSlider label="Level" value={item.percent} onChange={(v) => {
                const next = [...d.hard];
                next[i] = { ...item, percent: v };
                onChange({ ...d, hard: next });
              }} />
            </div>
          )}
        />
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">Soft Skills</h3>
        <SortableList
          items={d.soft}
          onChange={(soft) => onChange({ ...d, soft })}
          createItem={() => ({ icon: "💡", name: emptyL() })}
          keyExtractor={(_, i) => `ss-${i}`}
          addLabel="Soft skill əlavə et"
          renderItem={(item, i) => (
            <div className="flex items-end gap-3">
              <IconPicker value={item.icon} onChange={(v) => {
                const next = [...d.soft];
                next[i] = { ...item, icon: v };
                onChange({ ...d, soft: next });
              }} />
              <div className="flex-1">
                <LocalizedInput label="Name" value={item.name} onChange={(v) => {
                  const next = [...d.soft];
                  next[i] = { ...item, name: v };
                  onChange({ ...d, soft: next });
                }} />
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}

/* ──────── Achievements Tab ──────── */

type Achievement = { number: string; label: L; detail: L; icon: string };

function AchievementsTab({
  value,
  onChange,
}: {
  value: Achievement[] | undefined;
  onChange: (v: Achievement[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ number: "", label: emptyL(), detail: emptyL(), icon: "🏆" })}
      keyExtractor={(_, i) => `ach-${i}`}
      addLabel="Achievement əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <IconPicker value={item.icon} onChange={(v) => {
              const next = [...items];
              next[i] = { ...item, icon: v };
              onChange(next);
            }} />
            <div>
              <label className="mb-1 block text-xs text-gray-500">Number</label>
              <input type="text" value={item.number} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, number: e.target.value };
                onChange(next);
              }} placeholder="127%" className="w-24 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
          </div>
          <LocalizedInput label="Label" value={item.label} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, label: v };
            onChange(next);
          }} />
          <LocalizedInput label="Detail" value={item.detail} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, detail: v };
            onChange(next);
          }} />
        </div>
      )}
    />
  );
}

/* ──────── Timeline Tab ──────── */

type TimelineItem = { year: string; title: L; company: L; desc: L };

function TimelineTab({
  value,
  onChange,
}: {
  value: TimelineItem[] | undefined;
  onChange: (v: TimelineItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ year: "", title: emptyL(), company: emptyL(), desc: emptyL() })}
      keyExtractor={(_, i) => `tl-${i}`}
      addLabel="Timeline item əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <div>
            <label className="mb-1 block text-xs text-gray-500">Year</label>
            <input type="text" value={item.year} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, year: e.target.value };
              onChange(next);
            }} placeholder="2024" className="w-24 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
          </div>
          <LocalizedInput label="Title" value={item.title} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, title: v };
            onChange(next);
          }} />
          <LocalizedInput label="Company" value={item.company} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, company: v };
            onChange(next);
          }} />
          <LocalizedTextarea label="Description" value={item.desc} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, desc: v };
            onChange(next);
          }} rows={2} />
        </div>
      )}
    />
  );
}

/* ──────── Philosophy Tab ──────── */

type Principle = { icon: string; title: L; desc: L };
type PhilosophyData = { quote: L; author: string; principles: Principle[] };

function PhilosophyTab({
  value,
  onChange,
}: {
  value: PhilosophyData | undefined;
  onChange: (v: PhilosophyData) => void;
}) {
  const d: PhilosophyData = value ?? { quote: emptyL(), author: "", principles: [] };

  return (
    <div className="space-y-4">
      <LocalizedTextarea label="Quote" value={d.quote} onChange={(v) => onChange({ ...d, quote: v })} rows={3} />
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Author</label>
        <input type="text" value={d.author} onChange={(e) => onChange({ ...d, author: e.target.value })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
      </div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Principles</h3>
      <SortableList
        items={d.principles}
        onChange={(principles) => onChange({ ...d, principles })}
        createItem={() => ({ icon: "💡", title: emptyL(), desc: emptyL() })}
        keyExtractor={(_, i) => `pr-${i}`}
        addLabel="Principle əlavə et"
        renderItem={(item, i) => (
          <div className="space-y-2">
            <IconPicker value={item.icon} onChange={(v) => {
              const next = [...d.principles];
              next[i] = { ...item, icon: v };
              onChange({ ...d, principles: next });
            }} />
            <LocalizedInput label="Title" value={item.title} onChange={(v) => {
              const next = [...d.principles];
              next[i] = { ...item, title: v };
              onChange({ ...d, principles: next });
            }} />
            <LocalizedTextarea label="Description" value={item.desc} onChange={(v) => {
              const next = [...d.principles];
              next[i] = { ...item, desc: v };
              onChange({ ...d, principles: next });
            }} rows={2} />
          </div>
        )}
      />
    </div>
  );
}

/* ──────── Tools Tab ──────── */

type ToolItem = { name: string; icon: string; level: string };
const LEVELS = ["beginner", "intermediate", "advanced", "expert"];

type CertItem = {
  name: L;
  issuer: string;
  date: string;
  icon: string;
  image: string;
  credential_url: string;
  color: string;
};

type EduItem = {
  icon: string;
  degree: L;
  institution: string;
  years: string;
  field: L;
  desc: L;
};

type LangItem = {
  flag: string;
  name: L;
  level: string;
  percent: number;
};
const LANG_LEVELS = ["native", "fluent", "professional", "basic"];

type PressItem = {
  publication: string;
  title: L;
  date: string;
  quote: L;
  url: string;
};

type FaqItem = { question: L; answer: L };

type BookingData = {
  url: string;
  heading: L;
  subtitle: L;
};

function ToolsTab({
  value,
  onChange,
}: {
  value: ToolItem[] | undefined;
  onChange: (v: ToolItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ name: "", icon: "📊", level: "intermediate" })}
      keyExtractor={(_, i) => `tool-${i}`}
      addLabel="Tool əlavə et"
      renderItem={(item, i) => (
        <div className="flex flex-wrap items-end gap-3">
          <IconPicker value={item.icon} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, icon: v };
            onChange(next);
          }} />
          <div className="min-w-[140px] flex-1">
            <label className="mb-1 block text-xs text-gray-500">Name</label>
            <input type="text" value={item.name} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, name: e.target.value };
              onChange(next);
            }} className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">Level</label>
            <select value={item.level} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, level: e.target.value };
              onChange(next);
            }} className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white">
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    />
  );
}


function CertificationsTab({
  value,
  onChange,
}: {
  value: CertItem[] | undefined;
  onChange: (v: CertItem[]) => void;
}) {
  const items = value ?? [];
  const [logoPickIndex, setLogoPickIndex] = useState<number | null>(null);

  return (
    <>
    <ImageUploadModal
      open={logoPickIndex !== null}
      onClose={() => setLogoPickIndex(null)}
      folder="ABOUT"
      title="Sertifikat loqosu — kitabxana"
      onSelect={(url) => {
        if (logoPickIndex === null) return;
        const next = [...items];
        next[logoPickIndex] = { ...next[logoPickIndex], image: url };
        onChange(next);
        setLogoPickIndex(null);
      }}
    />
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({
        name: emptyL(),
        issuer: "",
        date: new Date().getFullYear().toString(),
        icon: "🏆",
        image: "",
        credential_url: "",
        color: "#4285F4",
      })}
      keyExtractor={(_, i) => `cert-${i}`}
      addLabel="Sertifikat əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <IconPicker value={item.icon} onChange={(v) => {
              const next = [...items];
              next[i] = { ...item, icon: v };
              onChange(next);
            }} />
            <div className="flex-1">
              <LocalizedInput label="Sertifikat adı" value={item.name} onChange={(v) => {
                const next = [...items];
                next[i] = { ...item, name: v };
                onChange(next);
              }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Issuer</label>
              <input type="text" value={item.issuer} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, issuer: e.target.value };
                onChange(next);
              }} placeholder="Google" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Tarix</label>
              <input type="text" value={item.date} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, date: e.target.value };
                onChange(next);
              }} placeholder="2024" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Rəng</label>
              <input type="color" value={item.color} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, color: e.target.value };
                onChange(next);
              }} className="h-8 w-full cursor-pointer rounded border border-gray-300 dark:border-gray-600" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Logo URL</label>
              <div className="flex gap-2">
                <input type="text" value={item.image} onChange={(e) => {
                  const next = [...items];
                  next[i] = { ...item, image: e.target.value };
                  onChange(next);
                }} placeholder="/uploads/cert.png" className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
                <button type="button" className="shrink-0 rounded border border-gray-300 px-2 text-xs dark:border-gray-600" onClick={() => setLogoPickIndex(i)}>
                  Kitabxana
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">Credential URL</label>
            <input type="url" value={item.credential_url} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, credential_url: e.target.value };
              onChange(next);
            }} placeholder="https://..." className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
          </div>
        </div>
      )}
    />
    </>
  );
}


function EducationTab({
  value,
  onChange,
}: {
  value: EduItem[] | undefined;
  onChange: (v: EduItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({
        icon: "🎓",
        degree: emptyL(),
        institution: "",
        years: "",
        field: emptyL(),
        desc: emptyL(),
      })}
      keyExtractor={(_, i) => `edu-${i}`}
      addLabel="Təhsil əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <IconPicker value={item.icon} onChange={(v) => {
              const next = [...items];
              next[i] = { ...item, icon: v };
              onChange(next);
            }} />
            <div className="flex-1">
              <LocalizedInput label="Dərəcə / Kurs" value={item.degree} onChange={(v) => {
                const next = [...items];
                next[i] = { ...item, degree: v };
                onChange(next);
              }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Qurum</label>
              <input type="text" value={item.institution} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, institution: e.target.value };
                onChange(next);
              }} placeholder="ADU" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">İllər</label>
              <input type="text" value={item.years} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, years: e.target.value };
                onChange(next);
              }} placeholder="2015 — 2019" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
          </div>
          <LocalizedInput label="Sahə" value={item.field} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, field: v };
            onChange(next);
          }} />
          <LocalizedTextarea label="Təsvir (optional)" value={item.desc} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, desc: v };
            onChange(next);
          }} rows={2} />
        </div>
      )}
    />
  );
}

/* ──────── Languages Tab ──────── */

function LanguagesTab({
  value,
  onChange,
}: {
  value: LangItem[] | undefined;
  onChange: (v: LangItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ flag: "🏳️", name: emptyL(), level: "basic", percent: 50 })}
      keyExtractor={(_, i) => `lang-${i}`}
      addLabel="Dil əlavə et"
      renderItem={(item, i) => (
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">Bayraq</label>
            <input type="text" value={item.flag} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, flag: e.target.value };
              onChange(next);
            }} className="w-16 rounded border border-gray-300 px-2 py-1 text-center text-lg dark:border-gray-600 dark:bg-gray-700" />
          </div>
          <div className="min-w-[160px] flex-1">
            <LocalizedInput label="Dil adı" value={item.name} onChange={(v) => {
              const next = [...items];
              next[i] = { ...item, name: v };
              onChange(next);
            }} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">Səviyyə</label>
            <select value={item.level} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, level: e.target.value };
              onChange(next);
            }} className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white">
              {LANG_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="w-40">
            <PercentageSlider value={item.percent} onChange={(v) => {
              const next = [...items];
              next[i] = { ...item, percent: v };
              onChange(next);
            }} />
          </div>
        </div>
      )}
    />
  );
}

/* ──────── Press Tab ──────── */

function PressTab({
  value,
  onChange,
}: {
  value: PressItem[] | undefined;
  onChange: (v: PressItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ publication: "", title: emptyL(), date: "", quote: emptyL(), url: "" })}
      keyExtractor={(_, i) => `press-${i}`}
      addLabel="Media mention əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Nəşr</label>
              <input type="text" value={item.publication} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, publication: e.target.value };
                onChange(next);
              }} placeholder="Marketing Weekly" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Tarix</label>
              <input type="text" value={item.date} onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, date: e.target.value };
                onChange(next);
              }} placeholder="2024-06" className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
            </div>
          </div>
          <LocalizedInput label="Məqalə başlığı" value={item.title} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, title: v };
            onChange(next);
          }} />
          <LocalizedTextarea label="Sitat (optional)" value={item.quote} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, quote: v };
            onChange(next);
          }} rows={2} />
          <div>
            <label className="mb-1 block text-xs text-gray-500">Link</label>
            <input type="url" value={item.url} onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, url: e.target.value };
              onChange(next);
            }} placeholder="https://..." className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
          </div>
        </div>
      )}
    />
  );
}


function AboutFaqTab({
  value,
  onChange,
}: {
  value: FaqItem[] | undefined;
  onChange: (v: FaqItem[]) => void;
}) {
  const items = value ?? [];

  return (
    <SortableList
      items={items}
      onChange={onChange}
      createItem={() => ({ question: emptyL(), answer: emptyL() })}
      keyExtractor={(_, i) => `faq-${i}`}
      addLabel="Sual əlavə et"
      renderItem={(item, i) => (
        <div className="space-y-2">
          <LocalizedInput label="Sual" value={item.question} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, question: v };
            onChange(next);
          }} />
          <LocalizedTextarea label="Cavab" value={item.answer} onChange={(v) => {
            const next = [...items];
            next[i] = { ...item, answer: v };
            onChange(next);
          }} rows={3} />
        </div>
      )}
    />
  );
}

/* ──────── Booking Tab ──────── */

function BookingTab({
  value,
  onChange,
}: {
  value: BookingData | undefined;
  onChange: (v: BookingData) => void;
}) {
  const d: BookingData = value ?? { url: "", heading: emptyL(), subtitle: emptyL() };
  const set = (patch: Partial<BookingData>) => onChange({ ...d, ...patch });

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
          Calendly / Booking URL
        </label>
        <input
          type="url"
          value={d.url}
          onChange={(e) => set({ url: e.target.value })}
          placeholder="https://calendly.com/your-link"
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
        <p className="mt-1 text-xs text-gray-400">
          Boş buraxsanız, standart CTA göstəriləcək.
        </p>
      </div>
      <LocalizedInput label="Heading" value={d.heading} onChange={(v) => set({ heading: v })} />
      <LocalizedTextarea label="Subtitle" value={d.subtitle} onChange={(v) => set({ subtitle: v })} rows={2} />
    </div>
  );
}
