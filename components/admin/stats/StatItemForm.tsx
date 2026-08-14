import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaTimes } from "react-icons/fa";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const statItemSchema = z.object({
  value: z.coerce.number().min(0).max(1_000_000_000),
  decimals: z.coerce.number().min(0).max(2).default(0),
  useGrouping: z.boolean().default(false),
  icon: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
  labelAz: z.string().min(1, "Label (AZ) tələb olunur").max(60),
  labelEn: z.string().max(60).nullable().optional(),
  labelRu: z.string().max(60).nullable().optional(),
  prefixAz: z.string().max(4).nullable().optional(),
  prefixEn: z.string().max(4).nullable().optional(),
  prefixRu: z.string().max(4).nullable().optional(),
  suffixAz: z.string().max(6).nullable().optional(),
  suffixEn: z.string().max(6).nullable().optional(),
  suffixRu: z.string().max(6).nullable().optional(),
});

function RHFLocalizedField({ 
  label, 
  namePrefix, 
  watch, 
  setValue, 
  register,
}: { 
  label: string; 
  namePrefix: string; 
  watch: any; 
  setValue: any; 
  register: any;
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
  
  return <LocalizedInput label={label} value={value} onChange={onChange} />;
}

export default function StatItemForm({
  initialData,
  onClose,
  onSave,
}: {
  initialData: any;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(statItemSchema),
    defaultValues: initialData || {
      value: 0,
      decimals: 0,
      useGrouping: false,
      isActive: true,
    },
  });

  const onSubmit = (data: any) => {
    onSave(data);
  };

  const previewAz = `${watch("prefixAz") || ""}${watch("value")}${watch("suffixAz") || ""}`;
  const previewLabelAz = watch("labelAz") || "Label";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-lg bg-white shadow-xl dark:bg-gray-800 md:flex-row">
        
        {/* Form Container */}
        <div className="flex-1 overflow-y-auto p-4 border-r dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold dark:text-white">
              {initialData ? "Elementi Redaktə Et" : "Yeni Element"}
            </h2>
            <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 md:hidden">
              <FaTimes />
            </button>
          </div>
          
          <form id="stat-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Rəqəm Dəyəri (Value)</label>
                <input type="number" step="any" {...register("value")} className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800" />
                {errors.value && <p className="mt-1 text-sm text-red-500">{errors.value.message as string}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Onluq hissə (0-2)</label>
                <input type="number" min="0" max="2" {...register("decimals")} className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <input type="checkbox" {...register("useGrouping")} className="rounded border-gray-300" />
                1000-lik qruplaşdırma (məs: 1 000)
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <input type="checkbox" {...register("isActive")} className="rounded border-gray-300" />
                Aktiv
              </label>
            </div>

            <p className="text-xs text-gray-500">
              Qeyd: AZ dili məcburidir. EN və RU boş qalsa, AZ dəyərinə avtomatik (fallback) ediləcək.
            </p>

            <RHFLocalizedField label="Başlıq (Label)" namePrefix="label" watch={watch} setValue={setValue} register={register} />
            {errors.labelAz && <p className="mt-1 text-sm text-red-500">{errors.labelAz.message as string}</p>}
            
            <RHFLocalizedField label="Prefix (Ön şəkilçi)" namePrefix="prefix" watch={watch} setValue={setValue} register={register} />
            <RHFLocalizedField label="Suffix (Son şəkilçi)" namePrefix="suffix" watch={watch} setValue={setValue} register={register} />

          </form>
          
          <div className="mt-6 flex justify-end gap-3 border-t pt-4 dark:border-gray-700 md:hidden">
            <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm">Ləğv et</button>
            <button type="submit" form="stat-form" disabled={isSubmitting} className="rounded-md bg-primary px-4 py-2 text-sm text-white">Yadda saxla</button>
          </div>
        </div>

        {/* Live Preview Container */}
        <div className="w-full bg-[#0f172a] p-8 text-white md:w-80 flex flex-col justify-center items-center rounded-r-lg relative">
            <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hidden md:block">
              <FaTimes />
            </button>
            <h3 className="absolute top-4 left-4 text-xs font-bold uppercase tracking-wider text-white/50">Canlı Önizləmə</h3>
            
            <div className="text-center w-full">
              <p className="text-4xl font-bold tabular-nums text-white">
                {previewAz}
              </p>
              <p className="mt-2 text-sm text-white/60">
                {previewLabelAz}
              </p>
            </div>
            
            <div className="absolute bottom-4 left-4 right-4 hidden justify-end gap-2 md:flex">
                <button type="button" onClick={onClose} className="rounded-md border border-white/20 px-4 py-2 text-sm hover:bg-white/10">Ləğv et</button>
                <button type="submit" form="stat-form" disabled={isSubmitting} className="rounded-md bg-accent px-4 py-2 text-sm text-white hover:bg-accent/90">Yadda saxla</button>
            </div>
        </div>
      </div>
    </div>
  );
}
