"use client";

import { useCallback, useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import IconPicker from "@/components/admin/shared/IconPicker";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import SortableList from "@/components/admin/shared/SortableList";

type L = { az: string; en: string; ru: string };
const emptyL = (): L => ({ az: "", en: "", ru: "" });

type EduItem = {
  icon: string;
  degree: L;
  institution: string;
  period: string;
  desc: L;
};

const DEFAULT_ITEM = (): EduItem => ({
  icon: "🎓",
  degree: emptyL(),
  institution: "",
  period: "",
  desc: emptyL(),
});

export default function EducationPage() {
  const [items, setItems] = useState<EduItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/about?section=education")
      .then((r) => (r.ok ? r.json() : { value: [] }))
      .then((d: { value?: unknown }) => {
        const val = d.value;
        setItems(Array.isArray(val) ? (val as EduItem[]) : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "education", value: items }),
      });
      setMsg(res.ok ? "Yadda saxlanıldı ✅" : "Xəta baş verdi ❌");
    } catch {
      setMsg("Xəta baş verdi ❌");
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(""), 3000);
    }
  }, [items]);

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
            Təhsil
          </h1>
          <div className="flex items-center gap-4">
            {msg && <span className="text-sm font-medium">{msg}</span>}
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saxlanılır..." : "Yadda saxla"}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
          <SortableList
            items={items}
            onChange={setItems}
            createItem={DEFAULT_ITEM}
            keyExtractor={(_, i) => `edu-${i}`}
            addLabel="Təhsil əlavə et"
            renderItem={(item, i) => (
              <div className="space-y-3">
                <div className="flex items-end gap-3">
                  <IconPicker
                    value={item.icon}
                    onChange={(v) => {
                      const next = [...items];
                      next[i] = { ...item, icon: v };
                      setItems(next);
                    }}
                  />
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-medium text-gray-500">
                      Müəssisə
                    </label>
                    <input
                      type="text"
                      value={item.institution}
                      onChange={(e) => {
                        const next = [...items];
                        next[i] = { ...item, institution: e.target.value };
                        setItems(next);
                      }}
                      placeholder="Universitenin adı"
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-500">
                      Dövr
                    </label>
                    <input
                      type="text"
                      value={item.period}
                      onChange={(e) => {
                        const next = [...items];
                        next[i] = { ...item, period: e.target.value };
                        setItems(next);
                      }}
                      placeholder="2018 – 2022"
                      className="w-32 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
                <LocalizedInput
                  label="Dərəcə / İxtisas"
                  value={item.degree}
                  onChange={(v) => {
                    const next = [...items];
                    next[i] = { ...item, degree: v };
                    setItems(next);
                  }}
                />
                <LocalizedTextarea
                  label="Əlavə məlumat"
                  value={item.desc}
                  onChange={(v) => {
                    const next = [...items];
                    next[i] = { ...item, desc: v };
                    setItems(next);
                  }}
                  rows={2}
                />
              </div>
            )}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
