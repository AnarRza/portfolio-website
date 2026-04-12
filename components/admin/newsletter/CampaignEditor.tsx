"use client";

import BlogEditor from "@/components/admin/blog/BlogEditor";

export function CampaignEditor({
  editorKey,
  html,
  onChange,
}: {
  editorKey: string;
  html: string;
  onChange: (h: string) => void;
}) {
  return (
    <BlogEditor
      key={editorKey}
      variant="html"
      initialHtml={html}
      onHtmlChange={onChange}
      autoSaveToast={false}
      className="min-h-[220px]"
    />
  );
}
