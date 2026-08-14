import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import { serviceIcons } from "@/lib/icons/service-icons";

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

export default function ServiceItemForm({
  initialData,
  onClose,
  onSave,
}: {
  initialData: any;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  // Map bullets arrays into objects for useFieldArray
  const defaultBullets = initialData?.bulletsAz?.map((_: any, i: number) => ({
    az: initialData.bulletsAz[i] || "",
    en: initialData.bulletsEn?.[i] || "",
    ru: initialData.bulletsRu?.[i] || "",
  })) || [];

  const { register, handleSubmit, control, watch, setValue } = useForm({
    defaultValues: {
      ...initialData,
      bullets: defaultBullets,
    },
  });

  const { fields: bulletFields, append: appendBullet, remove: removeBullet } = useFieldArray({
    control,
    name: "bullets",
  });

  const emphasis = watch("emphasis") || "standard";
  const iconKey = watch("iconKey") || "LuBox";

  const onSubmit = (data: any) => {
    // Transform bullets back to arrays
    const finalData = { ...data };
    finalData.bulletsAz = data.bullets.map((b: any) => b.az);
    finalData.bulletsEn = data.bullets.map((b: any) => b.en);
    finalData.bulletsRu = data.bullets.map((b: any) => b.ru);
    delete finalData.bullets;

    onSave(finalData);
  };

  const IconComp = serviceIcons[iconKey as keyof typeof serviceIcons] || serviceIcons.LuBox;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg bg-white shadow-xl dark:bg-gray-800">
        <div className="flex items-center justify-between border-b p-4 dark:border-gray-700">
          <h2 className="text-xl font-bold dark:text-white">
            {initialData ? "Xidməti Redaktə Et" : "Yeni Xidmət"}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <FaTimes />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <form id="service-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <RHFLocalizedField label="Başlıq" namePrefix="title" watch={watch} setValue={setValue} register={register} />
              <RHFLocalizedField label="Kateqoriya Badge" namePrefix="category" watch={watch} setValue={setValue} register={register} />
            </div>

            <RHFLocalizedField label="Təsvir" namePrefix="description" watch={watch} setValue={setValue} register={register} multiline />

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  İkon (Icon)
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    <IconComp className="h-5 w-5" />
                  </div>
                  <select
                    {...register("iconKey")}
                    className="flex-1 rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                  >
                    {Object.keys(serviceIcons).map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Vurğu (Emphasis)
                </label>
                <select
                  {...register("emphasis")}
                  className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                >
                  <option value="standard">Standard</option>
                  <option value="highlighted">Highlighted</option>
                  <option value="featured">Featured (span 2)</option>
                </select>
              </div>
            </div>

            {emphasis !== "standard" && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <h4 className="mb-4 font-medium text-primary">Metrik Məlumatı (Featured/Highlighted üçün)</h4>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Metrik Dəyəri (məs: +127%)
                    </label>
                    <input
                      {...register("metricValue")}
                      className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                    />
                  </div>
                  <RHFLocalizedField label="Metrik Etiketi" namePrefix="metricLabel" watch={watch} setValue={setValue} register={register} />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900 dark:text-white">Siyahı (Bullets)</h4>
                <button
                  type="button"
                  onClick={() => appendBullet({ az: "", en: "", ru: "" })}
                  className="flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  <FaPlus className="h-3 w-3" /> Sətir əlavə et
                </button>
              </div>
              
              <div className="space-y-2">
                {bulletFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start rounded-md border p-2 dark:border-gray-700">
                    <span className="mt-2 text-xs text-gray-400 w-4 text-center">{index + 1}.</span>
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <input
                        {...register(`bullets.${index}.az`)}
                        placeholder="AZ"
                        className="w-full rounded text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 px-2 py-1"
                      />
                      <input
                        {...register(`bullets.${index}.en`)}
                        placeholder="EN"
                        className="w-full rounded text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 px-2 py-1"
                      />
                      <input
                        {...register(`bullets.${index}.ru`)}
                        placeholder="RU"
                        className="w-full rounded text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 px-2 py-1"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBullet(index)}
                      className="mt-1 p-1 text-gray-400 hover:text-red-500"
                    >
                      <FaTrash className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 dark:text-white">Əlaqə URL</h4>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    URL (boş olsa da ox görünəcək)
                  </label>
                  <input
                    {...register("linkUrl")}
                    placeholder="/elaqe"
                    className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                  />
                </div>
                <RHFLocalizedField label="Keçid mətni" namePrefix="linkLabel" watch={watch} setValue={setValue} register={register} />
              </div>
            </div>

          </form>
        </div>

        <div className="flex justify-end gap-3 border-t p-4 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Ləğv et
          </button>
          <button
            type="submit"
            form="service-form"
            className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
          >
            Yadda saxla
          </button>
        </div>
      </div>
    </div>
  );
}
