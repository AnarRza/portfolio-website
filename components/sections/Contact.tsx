"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  FaEnvelope,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhone,
  FaTwitter,
} from "react-icons/fa";

type L = { az?: string; en?: string; ru?: string };

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? obj.en ?? obj.ru ?? "";
}

type ContactCfg = {
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: L;
  };
  socialMedia?: Record<string, string>;
};

const COPY: Record<
  string,
  {
    h2: string;
    sub: string;
    badge: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    submit: string;
    success: string;
    thanks: string;
    err: string;
  }
> = {
  az: {
    h2: "Layihəniz haqqında danışaq",
    sub: "Məqsədlərinizi və mövcud vəziyyəti qısaca yazın — 24 saat ərzində cavab veririk.",
    badge: "24 saat ərzində cavab",
    name: "Ad",
    email: "E-poçt",
    subject: "Mövzu",
    message: "Mesaj",
    submit: "Göndər",
    success: "Mesajınız qəbul edildi",
    thanks: "Tezliklə sizinlə əlaqə saxlayacağıq.",
    err: "Xəta baş verdi. Yenidən cəhd edin.",
  },
  en: {
    h2: "Let’s talk about your project",
    sub: "Share your goals and context — we reply within 24 hours.",
    badge: "Reply within 24 hours",
    name: "Name",
    email: "Email",
    subject: "Subject",
    message: "Message",
    submit: "Send message",
    success: "Message received",
    thanks: "We’ll get back to you shortly.",
    err: "Something went wrong. Please try again.",
  },
  ru: {
    h2: "Давайте обсудим ваш проект",
    sub: "Кратко опишите задачи — ответим в течение 24 часов.",
    badge: "Ответ за 24 часа",
    name: "Имя",
    email: "Email",
    subject: "Тема",
    message: "Сообщение",
    submit: "Отправить",
    success: "Сообщение получено",
    thanks: "Скоро свяжемся с вами.",
    err: "Ошибка. Попробуйте снова.",
  },
};

export default function Contact() {
  const locale = useLocale();
  const t = COPY[locale] ?? COPY.az;
  const [cfg, setCfg] = useState<ContactCfg | null>(null);
  const [formStart] = useState(() => Date.now().toString());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    fetch("/api/contact-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ContactCfg | null) => {
        if (d) setCfg(d);
      })
      .catch(() => {});
  }, []);

  const emailVal = cfg?.contactInfo?.email ?? "";
  const phoneVal = cfg?.contactInfo?.phone ?? "";
  const address = cfg?.contactInfo?.address;
  const social = cfg?.socialMedia ?? {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrMsg("");
    const fd = new FormData();
    fd.set("name", name);
    fd.set("email", email);
    fd.set("phone", "");
    fd.set("company", subject);
    fd.set("budget", "");
    fd.set("message", message);
    fd.set("contactMethod", "website");
    fd.set("preferredTime", "");
    fd.set("formStart", formStart);
    fd.set("website", "");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("err");
        setErrMsg(
          typeof data.message === "string" ? data.message : t.err,
        );
        return;
      }
      setStatus("ok");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("err");
      setErrMsg(t.err);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[var(--ds-color-accent)] focus:ring-2 focus:ring-[var(--ds-color-accent)]/35";

  return (
    <section
      id="contact"
      className="section-padding-x section-padding-y bg-[#0A0F1E] text-white"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-2">
          <h2
            id="contact-heading"
            className="marketing-section-h2 marketing-section-h2--inverse text-balance leading-tight"
          >
            {t.h2}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/65">{t.sub}</p>

          <span className="mt-6 inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-[var(--ds-color-accent)]">
            {t.badge}
          </span>

          <div className="mt-10 space-y-4">
            {emailVal ? (
              <a
                href={`mailto:${emailVal}`}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-md transition hover:border-white/20"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg">
                  <FaEnvelope className="text-[var(--ds-color-accent)]" aria-hidden />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/45">
                    Email
                  </div>
                  <div className="font-medium text-white">{emailVal}</div>
                </div>
              </a>
            ) : null}
            {phoneVal ? (
              <a
                href={`tel:${phoneVal.replace(/\s/g, "")}`}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-md transition hover:border-white/20"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg">
                  <FaPhone className="text-[var(--ds-color-accent)]" aria-hidden />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/45">
                    {locale === "en" ? "Phone" : locale === "ru" ? "Телефон" : "Telefon"}
                  </div>
                  <div className="font-medium text-white">{phoneVal}</div>
                </div>
              </a>
            ) : null}
            {address && loc(address, locale) ? (
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg">
                  <FaMapMarkerAlt className="text-[var(--ds-color-accent)]" aria-hidden />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/45">
                    {locale === "en" ? "Location" : locale === "ru" ? "Локация" : "Ünvan"}
                  </div>
                  <div className="font-medium text-white">{loc(address, locale)}</div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {social.github ? (
              <Link
                href={social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                aria-label="GitHub"
              >
                <FaGithub size={20} />
              </Link>
            ) : null}
            {social.linkedin ? (
              <Link
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                aria-label="LinkedIn"
              >
                <FaLinkedin size={20} />
              </Link>
            ) : null}
            {social.instagram ? (
              <Link
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                aria-label="Instagram"
              >
                <FaInstagram size={20} />
              </Link>
            ) : null}
            {social.twitter ? (
              <Link
                href={social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                aria-label="X"
              >
                <FaTwitter size={20} />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl md:p-8">
            {status === "ok" ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-2xl text-emerald-400">
                  ✓
                </div>
                <p className="text-lg font-semibold text-white">{t.success}</p>
                <p className="mt-2 text-sm text-white/60">{t.thanks}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label htmlFor="home-contact-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t.name}
                  </label>
                  <input
                    id="home-contact-name"
                    name="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label htmlFor="home-contact-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t.email}
                  </label>
                  <input
                    id="home-contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label htmlFor="home-contact-subject" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t.subject}
                  </label>
                  <input
                    id="home-contact-subject"
                    name="company"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className={inputClass}
                    maxLength={200}
                  />
                </div>
                <div>
                  <label htmlFor="home-contact-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/55">
                    {t.message}
                  </label>
                  <textarea
                    id="home-contact-message"
                    name="message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`${inputClass} min-h-[140px] resize-y`}
                  />
                </div>
                {status === "err" && errMsg ? (
                  <p className="text-sm text-red-400" role="alert">
                    {errMsg}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="mi-btn w-full rounded-xl bg-[var(--ds-color-accent)] py-3.5 text-sm font-bold text-[var(--ds-color-accent-fg)] disabled:opacity-60"
                >
                  {status === "loading" ? "…" : t.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
