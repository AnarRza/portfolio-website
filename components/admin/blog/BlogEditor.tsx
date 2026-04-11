"use client";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Core marketing blog WYSIWYG — Tiptap + design-system toolbar.
// ⚡ WHY THIS APPROACH: ProseMirror transactions + CharacterCount storage + optional auto-save callback.
// 🔄 ALTERNATIVES: Plate/Slate (more wiring), Lexical (Meta stack), CKEditor (bundle size).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CharacterCount } from "@tiptap/extension-character-count";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Typography } from "@tiptap/extension-typography";
import { Youtube } from "@tiptap/extension-youtube";
import type { JSONContent } from "@tiptap/core";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";
import {
  FaAlignCenter,
  FaAlignLeft,
  FaAlignRight,
  FaBold,
  FaCode,
  FaHighlighter,
  FaImage,
  FaItalic,
  FaLink,
  FaListOl,
  FaListUl,
  FaQuoteRight,
  FaRedo,
  FaStrikethrough,
  FaTable,
  FaUnderline,
  FaUndo,
  FaVideo,
  FaMinus,
} from "react-icons/fa";
import "highlight.js/styles/github-dark.min.css";

import { useToast } from "@/components/ToastProvider";
import { cn } from "@/lib/cn";

const lowlight = createLowlight(common);

const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function serializeDoc(editor: Editor): string {
  return JSON.stringify(editor.getJSON());
}

function countWordsFromEditor(editor: Editor): number {
  return editor.storage.characterCount.words();
}

function formatAzInt(n: number): string {
  return new Intl.NumberFormat("az-AZ").format(n);
}

function formatTimeAz(d: Date): string {
  return d.toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" });
}

function readingMinutes(words: number): number {
  if (words <= 0) return 0;
  return Math.max(1, Math.ceil(words / 200));
}

type ToolbarButtonProps = {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: ReactNode;
  className?: string;
};

function ToolbarButton({
  onClick,
  active,
  disabled,
  title,
  children,
  className,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active ?? false}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-ds border px-2 text-sm transition-colors",
        "border-border bg-elevated text-foreground hover:bg-border/40",
        active && "border-accent/60 bg-accent/15 text-accent",
        disabled && "cursor-not-allowed opacity-40 hover:bg-elevated",
        className,
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-border" aria-hidden />;
}

const extensions = [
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
  Placeholder.configure({
    placeholder: "Məqaləni buradan yazın...",
  }),
  CharacterCount.configure({
    limit: null,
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
      class: "my-6 aspect-video w-full max-w-full overflow-hidden rounded-ds-lg border border-border",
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
    HTMLAttributes: { class: "border border-border bg-muted/40 px-3 py-2 font-semibold" },
  }),
  TableCell.configure({
    HTMLAttributes: { class: "border border-border px-3 py-2 align-top" },
  }),
];

export type BlogEditorProps = {
  /** Initial TipTap JSON (`BlogPost.content`). Parent should remount with `key` when replacing document. */
  initialContent?: JSONContent | null;
  onChange?: (doc: JSONContent) => void;
  /** Called on auto-save interval when the document changed since last save. */
  onAutoSave?: (doc: JSONContent) => void | Promise<void>;
  /** Defaults to 30_000 ms. */
  autoSaveIntervalMs?: number;
  className?: string;
};

export default function BlogEditor({
  initialContent,
  onChange,
  onAutoSave,
  autoSaveIntervalMs = 30_000,
  className,
}: BlogEditorProps) {
  const { toast } = useToast();
  const [tick, setTick] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const lastSavedSerialized = useRef<string | null>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);

  const bump = useCallback(() => setTick((t) => t + 1), []);

  const editor = useEditor({
    extensions,
    content: initialContent ?? EMPTY_DOC,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        spellcheck: "true",
        class: cn(
          "blog-editor-prose min-h-[500px] max-w-none px-10 py-6 outline-none",
          "font-sans text-[1.0625rem] leading-[1.65] text-foreground",
          "focus:outline-none",
          "[&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-tight",
          "[&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight",
          "[&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold",
          "[&_p]:my-3",
          "[&_a]:text-primary [&_a]:underline",
          "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-accent/60 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted",
          "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6",
          "[&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6",
          "[&_hr]:my-8 [&_hr]:border-border",
          "[&_img]:mx-auto [&_img]:block",
          "[&_.tableWrapper]:my-4 [&_.tableWrapper]:overflow-x-auto",
        ),
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getJSON());
      bump();
    },
    onSelectionUpdate: () => {
      bump();
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const serialized = serializeDoc(editor);
    lastSavedSerialized.current = serialized;
  }, [editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const id = window.setInterval(async () => {
      if (editor.isDestroyed) return;
      const current = serializeDoc(editor);
      if (current === lastSavedSerialized.current) return;
      try {
        if (onAutoSave) {
          await onAutoSave(editor.getJSON());
        }
        lastSavedSerialized.current = current;
        const now = new Date();
        setLastSavedAt(now);
        toast("Avtomatik saxlanıldı", "success");
      } catch {
        toast("Avtomatik saxlanılmadı — şəbəkə və ya server xətası", "error");
      }
    }, autoSaveIntervalMs);
    return () => window.clearInterval(id);
  }, [autoSaveIntervalMs, editor, onAutoSave, toast]);

  useEffect(() => {
    if (linkOpen) {
      queueMicrotask(() => linkInputRef.current?.focus());
    }
  }, [linkOpen]);

  const words = useMemo(() => {
    if (!editor || editor.isDestroyed) return 0;
    void tick;
    return countWordsFromEditor(editor);
  }, [editor, tick]);

  const applyLink = useCallback(() => {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    setLinkOpen(false);
    setLinkUrl("");
  }, [editor, linkUrl]);

  const openLinkPopover = useCallback(() => {
    if (!editor) return;
    const prev = (editor.getAttributes("link").href as string | undefined) ?? "";
    setLinkUrl(prev);
    setLinkOpen(true);
  }, [editor]);

  const applyImage = useCallback(() => {
    if (!editor) return;
    const url = imageUrl.trim();
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
    setImageOpen(false);
    setImageUrl("");
  }, [editor, imageUrl]);

  const insertYoutube = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("YouTube video URL daxil edin:", "https://www.youtube.com/watch?v=");
    if (!url?.trim()) return;
    editor.commands.setYoutubeVideo({ src: url.trim() });
  }, [editor]);

  const colorPickerValue = (editor?.getAttributes("textStyle").color as string | undefined) ?? "#111827";

  if (!editor) {
    return (
      <div
        className={cn(
          "flex min-h-[500px] items-center justify-center rounded-ds-lg border border-border bg-elevated text-muted",
          className,
        )}
      >
        Editor yüklənir…
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-ds-lg border border-border bg-elevated shadow-ds-lg",
        className,
      )}
    >
      <div className="sticky top-0 z-20 border-b border-border bg-elevated/95 px-3 py-2 backdrop-blur supports-[backdrop-filter]:bg-elevated/80">
        <div className="flex flex-wrap items-center gap-1">
          <ToolbarButton
            title="Başlıq 1"
            active={editor.isActive("heading", { level: 1 })}
            disabled={!editor.can().chain().focus().toggleHeading({ level: 1 }).run()}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          >
            <span className="px-0.5 text-xs font-bold">H1</span>
          </ToolbarButton>
          <ToolbarButton
            title="Başlıq 2"
            active={editor.isActive("heading", { level: 2 })}
            disabled={!editor.can().chain().focus().toggleHeading({ level: 2 }).run()}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <span className="px-0.5 text-xs font-bold">H2</span>
          </ToolbarButton>
          <ToolbarButton
            title="Başlıq 3"
            active={editor.isActive("heading", { level: 3 })}
            disabled={!editor.can().chain().focus().toggleHeading({ level: 3 }).run()}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <span className="px-0.5 text-xs font-bold">H3</span>
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            title="Qalın"
            active={editor.isActive("bold")}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <FaBold className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Kursiv"
            active={editor.isActive("italic")}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <FaItalic className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Alt xətt"
            active={editor.isActive("underline")}
            disabled={!editor.can().chain().focus().toggleUnderline().run()}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <FaUnderline className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Üstüxətli"
            active={editor.isActive("strike")}
            disabled={!editor.can().chain().focus().toggleStrike().run()}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <FaStrikethrough className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            title="Inline kod"
            active={editor.isActive("code")}
            disabled={!editor.can().chain().focus().toggleCode().run()}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <FaCode className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Vurğula"
            active={editor.isActive("highlight")}
            disabled={!editor.can().chain().focus().toggleHighlight().run()}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
          >
            <FaHighlighter className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            title="Sola düzləndir"
            active={editor.isActive({ textAlign: "left" })}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
          >
            <FaAlignLeft className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Mərkəzə düzləndir"
            active={editor.isActive({ textAlign: "center" })}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
          >
            <FaAlignCenter className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Sağa düzləndir"
            active={editor.isActive({ textAlign: "right" })}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
          >
            <FaAlignRight className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <label
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1 rounded-ds border border-border bg-elevated px-2 text-xs font-medium text-foreground hover:bg-border/40",
            )}
            title="Mətn rəngi"
          >
            <span className="sr-only">Mətn rəngi</span>
            <input
              type="color"
              className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
              value={colorPickerValue.startsWith("#") ? colorPickerValue : "#111827"}
              onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            />
          </label>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-border/60 pt-2">
          <ToolbarButton
            title="Marker siyahısı"
            active={editor.isActive("bulletList")}
            disabled={!editor.can().chain().focus().toggleBulletList().run()}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <FaListUl className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Nömrəli siyahı"
            active={editor.isActive("orderedList")}
            disabled={!editor.can().chain().focus().toggleOrderedList().run()}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <FaListOl className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Sitat"
            active={editor.isActive("blockquote")}
            disabled={!editor.can().chain().focus().toggleBlockquote().run()}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <FaQuoteRight className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Ayırıcı xətt"
            disabled={!editor.can().chain().focus().setHorizontalRule().run()}
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <FaMinus className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <div className="relative">
            <ToolbarButton title="Keçid əlavə et" active={editor.isActive("link")} onClick={openLinkPopover}>
              <FaLink className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
            {linkOpen ? (
              <div className="absolute left-0 top-full z-30 mt-1 flex w-72 flex-col gap-2 rounded-ds border border-border bg-background p-2 shadow-ds-lg">
                <input
                  ref={linkInputRef}
                  className="w-full rounded-ds border border-border bg-elevated px-2 py-1.5 text-sm text-foreground"
                  placeholder="https://"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyLink();
                    }
                    if (e.key === "Escape") {
                      setLinkOpen(false);
                    }
                  }}
                />
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    className="rounded-ds px-2 py-1 text-xs text-muted hover:bg-border/30"
                    onClick={() => setLinkOpen(false)}
                  >
                    Ləğv
                  </button>
                  <button
                    type="button"
                    className="rounded-ds bg-primary px-2 py-1 text-xs font-medium text-primary-fg"
                    onClick={applyLink}
                  >
                    Tətbiq et
                  </button>
                </div>
              </div>
            ) : null}
          </div>
          <div className="relative">
            <ToolbarButton title="Şəkil (URL)" onClick={() => setImageOpen((o) => !o)}>
              <FaImage className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
            {imageOpen ? (
              <div className="absolute left-0 top-full z-30 mt-1 flex w-72 flex-col gap-2 rounded-ds border border-border bg-background p-2 shadow-ds-lg">
                <input
                  className="w-full rounded-ds border border-border bg-elevated px-2 py-1.5 text-sm text-foreground"
                  placeholder="Şəkil URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyImage();
                    }
                    if (e.key === "Escape") setImageOpen(false);
                  }}
                />
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    className="rounded-ds px-2 py-1 text-xs text-muted hover:bg-border/30"
                    onClick={() => setImageOpen(false)}
                  >
                    Ləğv
                  </button>
                  <button
                    type="button"
                    className="rounded-ds bg-primary px-2 py-1 text-xs font-medium text-primary-fg"
                    onClick={applyImage}
                  >
                    Əlavə et
                  </button>
                </div>
              </div>
            ) : null}
          </div>
          <ToolbarButton title="YouTube video" onClick={insertYoutube}>
            <FaVideo className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Cədvəl (3×3)"
            disabled={!editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true })}
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          >
            <FaTable className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarDivider />
          <ToolbarButton
            title="Geri al"
            disabled={!editor.can().chain().focus().undo().run()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <FaUndo className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            title="Təkrarla"
            disabled={!editor.can().chain().focus().redo().run()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <FaRedo className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
        </div>
      </div>

      <EditorContent editor={editor} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-elevated px-4 py-2 text-sm text-muted">
        <p className="tabular-nums">
          {formatAzInt(words)} söz • ~{readingMinutes(words)} dəq oxunma
        </p>
        <p className="text-xs text-subtle">
          {lastSavedAt ? (
            <>Avtomatik saxlanıldı {formatTimeAz(lastSavedAt)}</>
          ) : (
            <>Avtomatik saxlama: hər {Math.round(autoSaveIntervalMs / 1000)} s (dəyişiklik olduqda)</>
          )}
        </p>
      </div>
    </div>
  );
}
