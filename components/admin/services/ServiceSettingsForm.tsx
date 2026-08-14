"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import { Switch } from "@headlessui/react";

function RHFLocalizedField({ 
  label, 
  namePrefix, 
  watch, 
  setValue, 
  register,
  multiline = false 
}: { 
  label: string; 
  namePrefix: string; 
  watch: any; 
  setValue: any; 
  register: any;
  multiline?: boolean 
}) {
  useEffect(() => {
    register(`${namePrefix}Az`);
    register(`${namePrefix}En`);
    register(`${namePrefix}Ru`);
  }, [register, namePrefix]);

  const value = {
    az: watch(`${namePrefix}Az`) || "",
    en: watch(`${namePrefix}En`) || "",
    ru: watch(`${namePrefix}Ru`) || "",
  };
  const onChange = (v: any) => {
    setValue(`${namePrefix}Az`, v.az, { shouldDirty: true });
    setValue(`${namePrefix}En`, v.en, { shouldDirty: true });
    setValue(`${namePrefix}Ru`, v.ru, { shouldDirty: true });
  };
  
  if (multiline) {
    return <LocalizedTextarea label={label} value={value} onChange={onChange} />;
  }
  return <LocalizedInput label={label} value={value} onChange={onChange} />;
}

export default function ServiceSettingsForm({
  initialData,
}: {
  initialData: any;
}) {
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: initialData,
  });

  const isSectionVisible = watch("isSectionVisible");
  const showBadges = watch("showBadges");
  const showBullets = watch("showBullets");
  const featuredEnabled = watch("featuredEnabled");

  const onSubmit = async (data: any) => {
    try {
      const res = await fetch("/api/admin/services/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          columnsDesktop: Number(data.columnsDesktop),
          columnsTablet: Number(data.columnsTablet),
        }),
      });
      if (!res.ok) throw new Error("Xəta");
      toast.success("Ayarlar yeniləndi");
    } catch (err) {
      toast.error("Xəta baş verdi");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="rounded-lg border bg-white p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Bölmə Ayarları</h3>
            <p className="text-sm text-gray-500">Xidmətlər bölməsinin ümumi məlumatları</p>
          </div>
          <button 
            type="submit" 
            className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
          >
            Yadda saxla
          </button>
        </div>
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Bölmə aktivdir?</p>
              <p className="text-sm text-gray-500">Ana səhifədə göstər/gizlət</p>
            </div>
            <Switch
              checked={isSectionVisible}
              onChange={(v) => setValue("isSectionVisible", v)}
              className={`${
                isSectionVisible ? "bg-primary" : "bg-gray-200 dark:bg-gray-700"
              } relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
            >
              <span
                className={`${
                  isSectionVisible ? "translate-x-6" : "translate-x-1"
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </Switch>
          </div>

          <RHFLocalizedField
            label="Eyebrow (Üst Başlıq)"
            namePrefix="eyebrow"
            watch={watch}
            setValue={setValue}
            register={register}
          />
          <RHFLocalizedField
            label="Başlıq"
            namePrefix="heading"
            watch={watch}
            setValue={setValue}
            register={register}
          />
          <RHFLocalizedField
            label="Alt Başlıq"
            namePrefix="subheading"
            watch={watch}
            setValue={setValue}
            register={register}
            multiline
          />

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Masaüstü Sütun Sayı
              </label>
              <select
                {...register("columnsDesktop")}
                className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
              >
                <option value="2">2 Sütun</option>
                <option value="3">3 Sütun</option>
                <option value="4">4 Sütun</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Tablet Sütun Sayı
              </label>
              <select
                {...register("columnsTablet")}
                className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
              >
                <option value="1">1 Sütun</option>
                <option value="2">2 Sütun</option>
              </select>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showBadges}
                onChange={(e) => setValue("showBadges", e.target.checked)}
                className="rounded text-primary"
              />
              <span className="text-gray-700 dark:text-gray-300">
                Badge-ləri göstər
              </span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showBullets}
                onChange={(e) => setValue("showBullets", e.target.checked)}
                className="rounded text-primary"
              />
              <span className="text-gray-700 dark:text-gray-300">
                Siyahıları (bullets) göstər
              </span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={featuredEnabled}
                onChange={(e) => setValue("featuredEnabled", e.target.checked)}
                className="rounded text-primary"
              />
              <span className="text-gray-700 dark:text-gray-300">
                Featured kart aktivdir
              </span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
