import { configRepository } from "@/lib/repositories/config.repository";

const DEFAULT_CONTACT_CONFIG = {
  hero: {
    title: {
      az: "Mənimlə əlaqə saxlayın",
      en: "Contact Me",
      ru: "Свяжитесь со мной",
    },
    subtitle: {
      az: "24 saat ərzində geri dönüş",
      en: "Reply within 24 hours",
      ru: "Ответ в течение 24 часов",
    },
    enabled: true,
  },
  contactInfo: {
    email: "hello@example.com",
    phone: "",
    address: { az: "Bakı, Azərbaycan", en: "Baku, Azerbaijan", ru: "Баку, Азербайджан" },
  },
  socialMedia: {
    github: "",
    linkedin: "",
    instagram: "",
    twitter: "",
    whatsapp: "",
  },
  appearance: {
    backgroundColor: "#f9fafb",
    textColor: "#1f2937",
    accentColor: "#3b82f6",
  },
};

export async function loadContactConfigFromDb(): Promise<Record<string, unknown>> {
  const rows = await configRepository.getGroup("contact");
  if (rows.length === 0) return DEFAULT_CONTACT_CONFIG;
  const out: Record<string, unknown> = {};
  for (const row of rows) {
    const suffix = row.key.startsWith("contact.") ? row.key.slice(8) : row.key;
    out[suffix] = row.value as unknown;
  }
  return out;
}
