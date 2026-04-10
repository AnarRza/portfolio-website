import { z } from "zod";

/** FAQ items for contact page UI and JSON-LD */
export const contactFAQs = [
  {
    question: "Layihə müddəti nə qədər olur?",
    answer:
      "Əsasən layihənin həcmindən asılıdır; orta hesabla 2–6 həftə arası tipikdir.",
  },
  {
    question: "Qiymət necə hesablanır?",
    answer: "Tələblər və əhatə dairəsi müzakirədən sonra təklif hazırlanır.",
  },
  {
    question: "Hansı dillərdə işləyirsiniz?",
    answer: "Azərbaycan, ingilis və rus dillərində əlaqə saxlamaq mümkündür.",
  },
] as const;

const stringish = z.union([z.string(), z.undefined()]).transform((v) => v ?? "");

/** Contact POST body after FormData → object + server fields (see app/api/contact/route.ts) */
export const serverContactSchema = z.object({
  name: z.string().min(1, "Ad tələb olunur").max(200),
  email: z.string().email("Düzgün e-poçt daxil edin").max(320),
  phone: stringish.pipe(z.string().max(100)),
  company: stringish.pipe(z.string().max(200)),
  budget: stringish.pipe(z.string().max(100)),
  message: z.string().min(1, "Mesaj tələb olunur").max(10000),
  contactMethod: z.string().min(1).max(50),
  preferredTime: stringish.pipe(z.string().max(100)),
  projectTypes: z
    .union([z.string(), z.array(z.string()), z.undefined()])
    .transform((v) => {
      if (v === undefined || v === "") return [] as string[];
      return Array.isArray(v) ? v : [v];
    }),
  website: z.string().optional(),
  formStart: z.string().optional(),
  attachment: z.any().optional(),
  ip: z.string(),
  userAgent: z.string(),
  timestamp: z.string(),
});

export type ServerContactInput = z.infer<typeof serverContactSchema>;
