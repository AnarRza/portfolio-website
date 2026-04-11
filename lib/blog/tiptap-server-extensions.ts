// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Mirror admin TipTap extensions so `generateHTML` matches stored JSON on the server.
// ⚡ WHY THIS APPROACH: Shared extension list with BlogEditor keeps render parity without importing `"use client"` modules.
// 🔄 ALTERNATIVES: Client-only reader component (rejected: hurts SEO and first paint); lighter markdown-only blog (rejected: existing JSON).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Typography } from "@tiptap/extension-typography";
import { Youtube } from "@tiptap/extension-youtube";
import type { Extensions } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

let cached: Extensions | null = null;

/**
 * @description Lazily-built TipTap extension array for Node-side HTML generation.
 */
export function getBlogTiptapServerExtensions(): Extensions {
  if (cached) return cached;
  cached = [
    StarterKit.configure({
      codeBlock: false,
      link: {
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          class: "text-primary underline underline-offset-2",
        },
      },
    }),
    CodeBlockLowlight.configure({
      lowlight,
      defaultLanguage: "plaintext",
      HTMLAttributes: {
        class:
          "hljs my-4 block overflow-x-auto rounded-ds-lg border border-border bg-[#0d1117] p-4 font-mono text-sm leading-relaxed",
      },
    }),
    Image.configure({
      inline: false,
      allowBase64: false,
      resize: {
        enabled: true,
        directions: ["bottom-right", "bottom-left", "top-right", "top-left"],
        minWidth: 120,
        minHeight: 80,
        alwaysPreserveAspectRatio: true,
      },
      HTMLAttributes: {
        class: "max-w-full rounded-ds-lg border border-border",
      },
    }),
    Highlight.configure({
      multicolor: false,
    }),
    Typography,
    TextStyle,
    Color,
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    Youtube.configure({
      controls: true,
      nocookie: true,
      HTMLAttributes: {
        class:
          "my-6 aspect-video w-full max-w-full overflow-hidden rounded-ds-lg border border-border",
      },
    }),
    Table.configure({
      resizable: true,
      HTMLAttributes: {
        class: "border-collapse border border-border text-left text-sm",
      },
    }),
    TableRow,
    TableHeader.configure({
      HTMLAttributes: {
        class: "border border-border bg-muted/40 px-3 py-2 font-semibold",
      },
    }),
    TableCell.configure({
      HTMLAttributes: {
        class: "border border-border px-3 py-2 align-top",
      },
    }),
  ];
  return cached;
}
