import { z } from "zod";

const TITLE_MAX = 40;
const DESCRIPTION_MAX = 140;
const DURATION_MAX = 24;

const localizedCore = {
  titleAz: z.string().min(1).max(TITLE_MAX),
  titleEn: z.string().max(TITLE_MAX).optional().nullable(),
  titleRu: z.string().max(TITLE_MAX).optional().nullable(),
  descriptionAz: z.string().min(1).max(DESCRIPTION_MAX),
  descriptionEn: z.string().max(DESCRIPTION_MAX).optional().nullable(),
  descriptionRu: z.string().max(DESCRIPTION_MAX).optional().nullable(),
  durationAz: z.string().max(DURATION_MAX).optional().nullable(),
  durationEn: z.string().max(DURATION_MAX).optional().nullable(),
  durationRu: z.string().max(DURATION_MAX).optional().nullable(),
  deliverableAz: z.string().max(DURATION_MAX * 3).optional().nullable(),
  deliverableEn: z.string().max(DURATION_MAX * 3).optional().nullable(),
  deliverableRu: z.string().max(DURATION_MAX * 3).optional().nullable(),
};

export const processStepCreateSchema = z.object({
  ...localizedCore,
  iconKey: z.string().min(1).max(64),
  isActive: z.boolean().optional().default(true),
});

export type ProcessStepCreateInput = z.infer<typeof processStepCreateSchema>;

export const processStepUpdateSchema = z
  .object({
    titleAz: z.string().min(1).max(TITLE_MAX).optional(),
    titleEn: z.string().max(TITLE_MAX).optional().nullable(),
    titleRu: z.string().max(TITLE_MAX).optional().nullable(),
    descriptionAz: z.string().min(1).max(DESCRIPTION_MAX).optional(),
    descriptionEn: z.string().max(DESCRIPTION_MAX).optional().nullable(),
    descriptionRu: z.string().max(DESCRIPTION_MAX).optional().nullable(),
    durationAz: z.string().max(DURATION_MAX).optional().nullable(),
    durationEn: z.string().max(DURATION_MAX).optional().nullable(),
    durationRu: z.string().max(DURATION_MAX).optional().nullable(),
    deliverableAz: z.string().max(DURATION_MAX * 3).optional().nullable(),
    deliverableEn: z.string().max(DURATION_MAX * 3).optional().nullable(),
    deliverableRu: z.string().max(DURATION_MAX * 3).optional().nullable(),
    iconKey: z.string().min(1).max(64).optional(),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const defined = Object.values(data).some((v) => v !== undefined);
    if (!defined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one field required",
      });
    }
  });

export type ProcessStepUpdateInput = z.infer<typeof processStepUpdateSchema>;

export const processReorderSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(50),
});

export const processLayoutModeZod = z.enum(["TIMELINE", "STEPPER"]);

export const processSectionSettingsUpdateSchema = z.object({
  eyebrowAz: z.string().max(40).optional(),
  eyebrowEn: z.string().max(40).optional().nullable(),
  eyebrowRu: z.string().max(40).optional().nullable(),
  headingAz: z.string().max(80).optional(),
  headingEn: z.string().max(80).optional().nullable(),
  headingRu: z.string().max(80).optional().nullable(),
  subheadingAz: z.string().max(200).optional().nullable(),
  subheadingEn: z.string().max(200).optional().nullable(),
  subheadingRu: z.string().max(200).optional().nullable(),
  isSectionVisible: z.boolean().optional(),
  layoutMode: processLayoutModeZod.optional(),
  showConnector: z.boolean().optional(),
  showStepNumbers: z.boolean().optional(),
  showDuration: z.boolean().optional(),
  showDeliverable: z.boolean().optional(),
  columnsDesktop: z.coerce.number().int().min(3).max(5).optional(),
  ctaLabelAz: z.string().max(40).optional().nullable(),
  ctaLabelEn: z.string().max(40).optional().nullable(),
  ctaLabelRu: z.string().max(40).optional().nullable(),
  ctaUrl: z
    .union([z.string().url().max(2000), z.literal(""), z.null()])
    .optional(),
});

export type ProcessSectionSettingsUpdateInput = z.infer<
  typeof processSectionSettingsUpdateSchema
>;
