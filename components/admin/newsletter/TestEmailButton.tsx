"use client";

import { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";

import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";

export function TestEmailButton({ campaignId }: { campaignId: string }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast(j.error ?? "Test failed", "error");
        return;
      }
      toast("Test email göndərildi", "success");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      isLoading={busy}
      leftIcon={<FaPaperPlane className="h-3.5 w-3.5" />}
      onClick={() => void run()}
    >
      Test email
    </Button>
  );
}
