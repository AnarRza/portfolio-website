"use client";

import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { useState, useEffect } from "react";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import { updateStatsSectionAction } from "@/lib/actions/stats.actions";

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

export default function StatsSettingsForm({ initialData }: { initialData: any }) {
  const { register, handleSubmit, watch, setValue, formState: { isDirty, isSubmitting } } = useForm({
    defaultValues: initialData || {
      isActive: true,
    }
  });

  const onSubmit = async (data: any) => {
    try {
      await updateStatsSectionAction(data);
      toast.success("Bölmə ayarları yeniləndi");
    } catch (err) {
      toast.error("Xəta baş verdi");
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Bölmə Ayarları</h3>
        <p className="text-sm text-gray-500">
          Statistika bölməsinin əsas görünüşünü və başlıqlarını idarə edin.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            {...register("isActive")}
            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Bölmə saytda görünsün (Aktiv)
          </label>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <RHFLocalizedField label="Kiçik üst yazı (Eyebrow)" namePrefix="eyebrow" watch={watch} setValue={setValue} register={register} />
          <RHFLocalizedField label="Başlıq (Title)" namePrefix="title" watch={watch} setValue={setValue} register={register} />
        </div>

        <RHFLocalizedField label="Açıqlama (Description)" namePrefix="description" watch={watch} setValue={setValue} register={register} multiline />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90 disabled:opacity-50"
          >
            {isSubmitting ? "Saxlanılır..." : "Yadda saxla"}
          </button>
        </div>
      </form>
    </div>
  );
}
