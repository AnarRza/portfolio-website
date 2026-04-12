"use client";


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

import { MediaLibraryPicker } from "@/components/admin/media/MediaLibraryPicker";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";

const UPLOAD_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
]);

function isAllowedImageFile(file: File): boolean {
  return UPLOAD_IMAGE_MIMES.has(file.type);
}

const lowlight = createLowlight(common);

const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function serializeDoc(editor: Editor, variant: "json" | "html"): string {
  return variant === "html" ? editor.getHTML() : JSON.stringify(editor.getJSON());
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
  /** `json` (default): blog JSON doc. `html`: persist `editor.getHTML()` (e.g. case studies). */
  variant?: "json" | "html";
  /** Initial TipTap JSON (`BlogPost.content`). Parent should remount with `key` when replacing document. */
  initialContent?: JSONContent | null;
  /** Used when `variant="html"` — TipTap accepts an HTML fragment string. */
  initialHtml?: string | null;
  onChange?: (doc: JSONContent) => void;
  onHtmlChange?: (html: string) => void;
  /** Called on auto-save interval when the document changed since last save. */
  onAutoSave?: (doc: JSONContent) => void | Promise<void>;
  onHtmlAutoSave?: (html: string) => void | Promise<void>;
  /** Defaults to 30_000 ms. */
  autoSaveIntervalMs?: number;
  /** When false, auto-save success toasts are suppressed (case study draft saves). */
  autoSaveToast?: boolean;
  className?: string;
};

export default function BlogEditor({
  variant = "json",
  initialContent,
  initialHtml,
  onChange,
  onHtmlChange,
  onAutoSave,
  onHtmlAutoSave,
  autoSaveIntervalMs = 30_000,
  autoSaveToast = true,
  className,
}: BlogEditorProps) {
  const { toast } = useToast();
  const [tick, setTick] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalTab, setImageModalTab] = useState<"upload" | "url" | "library">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadDragOver, setUploadDragOver] = useState(false);
  const [imageUrlPreviewBroken, setImageUrlPreviewBroken] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const lastSavedSerialized = useRef<string | null>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bump = useCallback(() => setTick((t) => t + 1), []);

  const uploadImageFile = useCallback(
    async (ed: Editor, file: File) => {
      if (!isAllowedImageFile(file)) {
        throw new Error("Invalid image type");
      }
      if (file.size > 10 * 1024 * 1024) {
        throw new Error("File too large");
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "BLOG");
      const res = await fetch("/api/admin/media", { method: "POST", body: formData, credentials: "include" });
      const data = (await res.json()) as {
        data?: { publicUrl?: string };
        error?: string;
        message?: string;
      };
      const url = data.data?.publicUrl;
      if (!res.ok || !url) {
        throw new Error(data.message ?? data.error ?? "Upload failed");
      }
      ed.chain().focus().setImage({ src: url }).run();
    },
    [],
  );

  const initialDoc =
    variant === "html"
      ? initialHtml && initialHtml.trim().length > 0
        ? initialHtml
        : "<p></p>"
      : (initialContent ?? EMPTY_DOC);

  const editor = useEditor({
    extensions,
    content: initialDoc,
    immediatelyRender: false,
    onCreate: ({ editor: ed }) => {
      editorRef.current = ed;
    },
    onDestroy: () => {
      editorRef.current = null;
    },
    editorProps: {
      handleDOMEvents: {
        dragover: (_view, event) => {
          if (event.dataTransfer?.types?.includes("Files")) {
            event.preventDefault();
          }
          return false;
        },
      },
      handleDrop: (_view, event, _slice, moved) => {
        if (moved) return false;
        const ed = editorRef.current;
        if (!ed || ed.isDestroyed) return false;
        const files = event.dataTransfer?.files;
        if (!files?.length) return false;
        const imageFile = Array.from(files).find(isAllowedImageFile);
        if (!imageFile) return false;
        event.preventDefault();
        void (async () => {
          try {
            await uploadImageFile(ed, imageFile);
            toast("Şəkil əlavə edildi", "success");
          } catch {
            toast("Şəkil yüklənmədi — format, ölçü və ya şəbəkəni yoxlayın", "error");
          }
        })();
        return true;
      },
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
      if (variant === "html") {
        onHtmlChange?.(ed.getHTML());
      } else {
        onChange?.(ed.getJSON());
      }
      bump();
    },
    onSelectionUpdate: () => {
      bump();
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const serialized = serializeDoc(editor, variant);
    lastSavedSerialized.current = serialized;
  }, [editor, variant]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const id = window.setInterval(async () => {
      if (editor.isDestroyed) return;
      const current = serializeDoc(editor, variant);
      if (current === lastSavedSerialized.current) return;
      try {
        if (variant === "html" && onHtmlAutoSave) {
          await onHtmlAutoSave(editor.getHTML());
        } else if (variant === "json" && onAutoSave) {
          await onAutoSave(editor.getJSON());
        } else {
          return;
        }
        lastSavedSerialized.current = current;
        const now = new Date();
        setLastSavedAt(now);
        if (autoSaveToast) {
          toast("Avtomatik saxlanıldı", "success");
        }
      } catch {
        toast("Avtomatik saxlanılmadı — şəbəkə və ya server xətası", "error");
      }
    }, autoSaveIntervalMs);
    return () => window.clearInterval(id);
  }, [
    autoSaveIntervalMs,
    autoSaveToast,
    editor,
    onAutoSave,
    onHtmlAutoSave,
    toast,
    variant,
  ]);

  useEffect(() => {
    if (linkOpen) {
      queueMicrotask(() => linkInputRef.current?.focus());
    }
  }, [linkOpen]);

  useEffect(() => {
    setImageUrlPreviewBroken(false);
  }, [imageUrl]);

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

  const closeImageModal = useCallback(() => {
    setImageModalOpen(false);
    setImageUrl("");
    setImageModalTab("upload");
    setUploadDragOver(false);
  }, []);

  const openImageModal = useCallback(() => {
    setImageModalOpen(true);
    setImageModalTab("upload");
    setImageUrl("");
  }, []);

  const insertImageFromUrl = useCallback(() => {
    if (!editor) return;
    const url = imageUrl.trim();
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
    closeImageModal();
  }, [closeImageModal, editor, imageUrl]);

  const insertImageFromLibrary = useCallback(
    (url: string) => {
      if (!editor) return;
      editor.chain().focus().setImage({ src: url }).run();
      toast("Şəkil əlavə edildi", "success");
      closeImageModal();
    },
    [closeImageModal, editor, toast],
  );

  const handlePickUploadFiles = useCallback(
    async (list: FileList | File[] | null) => {
      if (!editor || !list?.length) return;
      const file = Array.from(list).find(isAllowedImageFile);
      if (!file) {
        toast("Dəstəklənən şəkil formatı deyil", "error");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast("Fayl ən çox 10MB ola bilər", "error");
        return;
      }
      setUploadBusy(true);
      try {
        await uploadImageFile(editor, file);
        toast("Şəkil əlavə edildi", "success");
        closeImageModal();
      } catch {
        toast("Yükləmə uğursuz oldu — yenidən cəhd edin", "error");
      } finally {
        setUploadBusy(false);
      }
    },
    [closeImageModal, editor, toast, uploadImageFile],
  );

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
          <ToolbarButton title="Şəkil əlavə et" onClick={openImageModal}>
            <FaImage className="h-3.5 w-3.5" aria-hidden />
          </ToolbarButton>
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

      <Modal
        open={imageModalOpen}
        onClose={closeImageModal}
        title="Şəkil əlavə et"
        description="Fayl yükləyin və ya birbaşa URL daxil edin."
        className="max-w-md"
        footer={
          imageModalTab === "url" ? (
            <>
              <Button type="button" variant="ghost" size="sm" onClick={closeImageModal}>
                Ləğv
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={insertImageFromUrl}
                disabled={!imageUrl.trim()}
              >
                Əlavə et
              </Button>
            </>
          ) : undefined
        }
      >
        <div className="flex gap-1 rounded-ds border border-border bg-background p-1">
          <button
            type="button"
            className={cn(
              "flex-1 rounded-ds px-3 py-2 text-sm font-medium transition-colors",
              imageModalTab === "upload"
                ? "bg-accent/15 text-accent"
                : "text-muted hover:bg-border/30",
            )}
            onClick={() => setImageModalTab("upload")}
          >
            Yüklə
          </button>
          <button
            type="button"
            className={cn(
              "flex-1 rounded-ds px-3 py-2 text-sm font-medium transition-colors",
              imageModalTab === "library"
                ? "bg-accent/15 text-accent"
                : "text-muted hover:bg-border/30",
            )}
            onClick={() => setImageModalTab("library")}
          >
            Kitabxana
          </button>
          <button
            type="button"
            className={cn(
              "flex-1 rounded-ds px-3 py-2 text-sm font-medium transition-colors",
              imageModalTab === "url"
                ? "bg-accent/15 text-accent"
                : "text-muted hover:bg-border/30",
            )}
            onClick={() => setImageModalTab("url")}
          >
            URL
          </button>
        </div>

        {imageModalTab === "upload" ? (
          <div className="mt-4 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml"
              className="sr-only"
              onChange={(e) => {
                void handlePickUploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <div
              role="button"
              tabIndex={0}
              aria-disabled={uploadBusy}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (!uploadBusy) fileInputRef.current?.click();
                }
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                setUploadDragOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setUploadDragOver(false);
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setUploadDragOver(false);
                void handlePickUploadFiles(e.dataTransfer.files);
              }}
              className={cn(
                "flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-ds-lg border-2 border-dashed px-4 py-8 text-center transition-colors",
                uploadDragOver
                  ? "border-accent bg-accent/10"
                  : "border-border bg-muted/20 hover:border-accent/50",
                uploadBusy && "pointer-events-none opacity-60",
              )}
              onClick={() => {
                if (!uploadBusy) fileInputRef.current?.click();
              }}
            >
              <FaImage className="mb-2 h-8 w-8 text-muted" aria-hidden />
              <p className="text-sm text-foreground">
                {uploadBusy ? "Yüklənir…" : "Faylı buraya sürüyün və ya klikləyin"}
              </p>
              <p className="mt-1 text-xs text-subtle">JPEG, PNG, WebP, GIF, AVIF, SVG — max 10MB (Media)</p>
            </div>
          </div>
        ) : imageModalTab === "library" ? (
          <div className="mt-4 max-h-[60vh] overflow-hidden">
            <MediaLibraryPicker
              defaultFolder="BLOG"
              onPick={(url) => insertImageFromLibrary(url)}
            />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-medium text-muted" htmlFor="blog-image-url">
              Şəkil URL
            </label>
            <input
              id="blog-image-url"
              className="w-full rounded-ds border border-border bg-background px-3 py-2 text-sm text-foreground"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  insertImageFromUrl();
                }
              }}
            />
            {imageUrl.trim() ? (
              <div className="overflow-hidden rounded-ds border border-border bg-muted/10 p-2">
                {!imageUrlPreviewBroken ? (
              
                  <img
                    src={imageUrl.trim()}
                    alt=""
                    className="mx-auto max-h-48 w-auto max-w-full object-contain"
                    onError={() => setImageUrlPreviewBroken(true)}
                  />
                ) : (
                  <p className="py-4 text-center text-xs text-muted">Önbaxış mümkün olmadı (URL yoxlayın)</p>
                )}
              </div>
            ) : null}
          </div>
        )}
      </Modal>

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
