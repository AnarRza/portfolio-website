"use client";

import { Inter } from "next/font/google";
import { useEffect } from "react";

import "./globals.css";

import globalMessages from "@/messages/az.json";

const inter = Inter({ subsets: ["latin"] });

type GlobalErrorStrings = {
  badge: string;
  title: string;
  subtitle: string;
  retry: string;
};

function readGlobalCopy(): GlobalErrorStrings {
  const raw = globalMessages as { errors?: { global?: Partial<GlobalErrorStrings> } };
  const g = raw.errors?.global;
  return {
    badge: g?.badge ?? "Error",
    title: g?.title ?? "Something went wrong",
    subtitle: g?.subtitle ?? "Please try again.",
    retry: g?.retry ?? "Try again",
  };
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const copy = readGlobalCopy();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="az" suppressHydrationWarning>
      <body
        className={`${inter.className} flex min-h-screen flex-col items-center justify-center bg-[#0a0f1e] px-6 text-center text-slate-100 antialiased`}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300/90">{copy.badge}</p>
        <h1 className="mt-4 max-w-md font-semibold text-2xl text-white sm:text-3xl">{copy.title}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">{copy.subtitle}</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
        >
          {copy.retry}
        </button>
      </body>
    </html>
  );
}
