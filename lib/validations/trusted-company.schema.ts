import { z } from "zod";

const optionalUrlCreate = z
  .union([z.string().url().max(2000), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

const optionalUrlUpdate = z
  .union([z.string().url().max(2000), z.literal(""), z.null()])
  .optional();

const requiredUrl = z.string().url().max(2000);

const localizedCore = {
  nameAz: z.string().min(1).max(200),
  nameEn: z.string().max(200).optional().nullable(),
  nameRu: z.string().max(200).optional().nullable(),
  altTextAz: z.string().max(300).optional().nullable(),
  altTextEn: z.string().max(300).optional().nullable(),
  altTextRu: z.string().max(300).optional().nullable(),
};

export const trustedCompanyCreateSchema = z.object({
  ...localizedCore,
  logoLight: requiredUrl,
  logoDark: optionalUrlCreate,
  websiteUrl: optionalUrlCreate,
  isActive: z.boolean().optional().default(true),
});

export type TrustedCompanyCreateInput = z.infer<typeof trustedCompanyCreateSchema>;

export const trustedCompanyUpdateSchema = z
  .object({
    nameAz: z.string().min(1).max(200).optional(),
    nameEn: z.string().max(200).optional().nullable(),
    nameRu: z.string().max(200).optional().nullable(),
    altTextAz: z.string().max(300).optional().nullable(),
    altTextEn: z.string().max(300).optional().nullable(),
    altTextRu: z.string().max(300).optional().nullable(),
    logoLight: requiredUrl.optional(),
    logoDark: optionalUrlUpdate,
    websiteUrl: optionalUrlUpdate,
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

export type TrustedCompanyUpdateInput = z.infer<typeof trustedCompanyUpdateSchema>;

export const trustedCompanyReorderSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(200),
});

export const trustedDisplayModeZod = z.enum(["MARQUEE", "GRID"]);
export const trustedMarqueeDirectionZod = z.enum(["LEFT", "RIGHT"]);
export const trustedHeadingPositionZod = z.enum(["SIDE", "TOP"]);
export const trustedContainerStyleZod = z.enum(["PLAIN", "BAND"]);

export const trustedSectionSettingsUpdateSchema = z.object({
  titleAz: z.string().max(200).optional(),
  titleEn: z.string().max(200).optional().nullable(),
  titleRu: z.string().max(200).optional().nullable(),
  subtitleAz: z.string().max(300).optional().nullable(),
  subtitleEn: z.string().max(300).optional().nullable(),
  subtitleRu: z.string().max(300).optional().nullable(),
  isSectionVisible: z.boolean().optional(),
  displayMode: trustedDisplayModeZod.optional(),
  marqueeSpeed: z.coerce.number().int().min(5).max(180).optional(),
  marqueeDirection: trustedMarqueeDirectionZod.optional(),
  pauseOnHover: z.boolean().optional(),
  grayscale: z.boolean().optional(),
  logosPerRowDesktop: z.coerce.number().int().min(2).max(10).optional(),
  logosPerRowTablet: z.coerce.number().int().min(2).max(8).optional(),
  logosPerRowMobile: z.coerce.number().int().min(1).max(4).optional(),
  headingPositionDesktop: trustedHeadingPositionZod.optional(),
  containerStyleDesktop: trustedContainerStyleZod.optional(),
  containerStyleMobile: trustedContainerStyleZod.optional(),
  showCount: z.boolean().optional(),
  minCountForCount: z.coerce.number().int().min(1).max(999).optional(),
});

export type TrustedSectionSettingsUpdateInput = z.infer<
  typeof trustedSectionSettingsUpdateSchema
>;
