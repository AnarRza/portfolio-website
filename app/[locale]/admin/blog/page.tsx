"use client";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Admin shell for blog — list tab (posts) vs appearance settings.
// ⚡ WHY THIS APPROACH: Tabbed layout keeps `BlogAdminListTab` self-contained (data + Step 4 table UX).
// 🔄 ALTERNATIVES: Separate routes `/admin/blog` vs `/admin/blog/settings` (more clicks for editors).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import AdminLayout from "@/components/layout/AdminLayout";
import { FaSave, FaPalette, FaEdit } from "react-icons/fa";

import BlogAdminListTab from "@/components/admin/blog/BlogAdminListTab";

interface BlogAppearance {
  titleFont: { family: string; size: number; weight: string; color: string };
  contentFont: { family: string; size: number; weight: string; color: string };
  accentColor: string;
  backgroundColor: string;
  cardBackground: string;
}

export default function BlogAdminPage() {
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState<"list" | "appearance">("list");
  const [appearance, setAppearance] = useState<BlogAppearance>({
    titleFont: { family: "Inter", size: 32, weight: "700", color: "#1F2937" },
    contentFont: { family: "Inter", size: 16, weight: "400", color: "#4B5563" },
    accentColor: "#3B82F6",
    backgroundColor: "#FFFFFF",
    cardBackground: "#F9FAFB",
  });

  useEffect(() => {
    const fetchAppearance = async () => {
      try {
        const res = await fetch("/api/blog/appearance");
        if (res.ok) {
          const data = await res.json();
          setAppearance(data);
        }
      } catch (error) {
        console.error("Failed to fetch appearance:", error);
      }
    };
    void fetchAppearance();
  }, []);

  const handleSaveAppearance = async () => {
    try {
      const res = await fetch("/api/blog/appearance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appearance),
      });

      if (res.ok) {
        alert("Görünüş ayarları saxlanıldı!");
      }
    } catch (error) {
      console.error("Failed to save appearance:", error);
      alert("Xəta baş verdi!");
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
            Blog İdarəetmə
          </h1>
          <p className="text-gray-600 dark:text-gray-100">
            Blog yazılarını əlavə edin, redaktə edin və görünüş ayarlarını idarə
            edin
          </p>
        </div>

        <div className="mb-6 flex gap-4 border-b border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setActiveTab("list")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "list"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900 dark:text-gray-100 dark:hover:text-white"
            }`}
          >
            <FaEdit className="mr-2 inline" />
            Blog Yazıları
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("appearance")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "appearance"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900 dark:text-gray-100 dark:hover:text-white"
            }`}
          >
            <FaPalette className="mr-2 inline" />
            Görünüş Ayarları
          </button>
        </div>

        {activeTab === "list" && <BlogAdminListTab locale={locale} />}

        {activeTab === "appearance" && (
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
              Görünüş Ayarları
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Başlıq Şrifti
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Şrift
                    </label>
                    <input
                      type="text"
                      value={appearance.titleFont.family}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          titleFont: {
                            ...appearance.titleFont,
                            family: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Ölçü (px)
                    </label>
                    <input
                      type="number"
                      value={appearance.titleFont.size}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          titleFont: {
                            ...appearance.titleFont,
                            size: parseInt(e.target.value, 10),
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Qalınlıq
                    </label>
                    <input
                      type="text"
                      value={appearance.titleFont.weight}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          titleFont: {
                            ...appearance.titleFont,
                            weight: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.titleFont.color}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          titleFont: {
                            ...appearance.titleFont,
                            color: e.target.value,
                          },
                        })
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Məzmun Şrifti
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Şrift
                    </label>
                    <input
                      type="text"
                      value={appearance.contentFont.family}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          contentFont: {
                            ...appearance.contentFont,
                            family: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Ölçü (px)
                    </label>
                    <input
                      type="number"
                      value={appearance.contentFont.size}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          contentFont: {
                            ...appearance.contentFont,
                            size: parseInt(e.target.value, 10),
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Qalınlıq
                    </label>
                    <input
                      type="text"
                      value={appearance.contentFont.weight}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          contentFont: {
                            ...appearance.contentFont,
                            weight: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.contentFont.color}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          contentFont: {
                            ...appearance.contentFont,
                            color: e.target.value,
                          },
                        })
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Rənglər
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Accent Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.accentColor}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          accentColor: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Arxa Fon
                    </label>
                    <input
                      type="color"
                      value={appearance.backgroundColor}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          backgroundColor: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-50">
                      Kart Fonu
                    </label>
                    <input
                      type="color"
                      value={appearance.cardBackground}
                      onChange={(e) =>
                        setAppearance({
                          ...appearance,
                          cardBackground: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => void handleSaveAppearance()}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 text-white transition-colors hover:bg-blue-700"
                >
                  <FaSave /> Saxla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
