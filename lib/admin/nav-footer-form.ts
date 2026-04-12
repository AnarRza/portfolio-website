

import type {
  FooterColumnInput,
  FooterLinkInput,
  NavLinkInput,
} from "@/lib/validations/nav-footer.schema";

export type L3 = { az: string; en: string; ru: string };

export function emptyL3(): L3 {
  return { az: "", en: "", ru: "" };
}

export function newId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function defaultNavLink(): NavLinkInput {
  return {
    id: newId("nav"),
    labelAz: "",
    labelEn: "",
    labelRu: "",
    url: "/",
    newTab: false,
    hidden: false,
  };
}

export function defaultFooterLink(): FooterLinkInput {
  return {
    id: newId("fl"),
    labelAz: "",
    labelEn: "",
    labelRu: "",
    url: "/",
    newTab: false,
  };
}

export function defaultFooterColumn(): FooterColumnInput {
  return {
    id: newId("col"),
    titleAz: "",
    titleEn: "",
    titleRu: "",
    links: [],
  };
}

export function defaultSocialLink(): {
  id: string;
  platform: string;
  icon: string;
  url: string;
} {
  return {
    id: newId("soc"),
    platform: "github",
    icon: "🔗",
    url: "https://",
  };
}
