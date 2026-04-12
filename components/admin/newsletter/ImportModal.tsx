"use client";

import { useCallback, useState } from "react";
import { FaFileCsv, FaTimes } from "react-icons/fa";

import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function ImportModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);
  const [busy, setBusy] = useState(false);

  const parsePreview = useCallback(async (f: File) => {
    const text = await f.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    const rows = lines.slice(0, 6).map((l) => l.split(",").map((c) => c.replace(/^"|"$/g, "")));
    setPreview(rows);
  }, []);

  const onPick = async (f: File | null) => {
    setFile(f);
    if (f) await parsePreview(f);
    else setPreview([]);
  };

  const run = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/admin/newsletter/subscribers", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const j = (await res.json().catch(() => ({}))) as {
        added?: number;
        skipped?: number;
        errors?: number;
        error?: string;
      };
      if (!res.ok) {
        toast(j.error ?? "Import failed", "error");
        return;
      }
      toast(
        `Əlavə: ${j.added ?? 0}, artıq var: ${j.skipped ?? 0}, xəta: ${j.errors ?? 0}`,
        "success",
      );
      onImported();
      onClose();
      setFile(null);
      setPreview([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="CSV idxal">
      <div className="space-y-4 text-sm text-gray-800 dark:text-gray-100">
        <p className="text-xs text-gray-600 dark:text-gray-300">
          Format: bir sütun <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">email</code>{" "}
          (header opsional). Nümunə:
        </p>
        <pre className="rounded-lg bg-gray-100 p-2 text-xs dark:bg-gray-900">email{"\n"}a@b.com</pre>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-8 hover:border-primary dark:border-gray-600">
          <FaFileCsv className="mb-2 h-8 w-8 text-gray-400" />
          <span className="text-xs text-gray-600 dark:text-gray-300">
            Fayl seçin və ya buraya atın
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => void onPick(e.target.files?.[0] ?? null)}
          />
        </label>
        {file ? (
          <p className="flex items-center justify-between text-xs">
            <span>{file.name}</span>
            <button type="button" className="text-red-600" onClick={() => void onPick(null)}>
              <FaTimes />
            </button>
          </p>
        ) : null}
        {preview.length > 0 ? (
          <div className="max-h-40 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-xs">
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                    {row.map((c, j) => (
                      <td key={j} className="px-2 py-1">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Bağla
          </Button>
          <Button type="button" disabled={!file || busy} onClick={() => void run()}>
            {busy ? "İdxal…" : "İdxal et"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
