"use client";

import { useCallback, useEffect, useState } from "react";
import { FaEye, FaEyeSlash, FaKey, FaShieldAlt, FaUser } from "react-icons/fa";

import AdminLayout from "@/components/layout/AdminLayout";

type Tab = "profile" | "password" | "security";

export default function AdminProfileSettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [msg, setMsg] = useState("");

  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [cfPw, setCfPw] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showCf, setShowCf] = useState(false);

  const [totpQr, setTotpQr] = useState<string | null>(null);
  const [manualKey, setManualKey] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [disablePw, setDisablePw] = useState("");
  const [disableCode, setDisableCode] = useState("");

  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash;
      if (h === "#password") setTab("password");
      else if (h === "#security") setTab("security");
      else if (h === "#profile") setTab("profile");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    void fetch("/api/admin/profile", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { data?: { displayName?: string | null; email?: string | null; avatarUrl?: string | null } }) => {
        if (!j?.data) return;
        setDisplayName(j.data.displayName ?? "");
        setEmail(j.data.email ?? "");
        setAvatarUrl(j.data.avatarUrl ?? "");
      })
      .catch(() => {});
  }, []);

  const saveProfile = useCallback(async () => {
    setMsg("");
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ displayName, email: email || null, avatarUrl: avatarUrl || null }),
    });
    setMsg(res.ok ? "Yadda saxlanıldı" : "Xəta");
  }, [displayName, email, avatarUrl]);

  const changePassword = useCallback(async () => {
    setMsg("");
    const res = await fetch("/api/admin/profile/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        currentPassword: curPw,
        newPassword: newPw,
        confirmPassword: cfPw,
      }),
    });
    if (res.ok) {
      window.location.href = "/az/admin/login";
      return;
    }
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    setMsg(j.error ?? "Xəta");
  }, [curPw, newPw, cfPw]);

  const strength = (() => {
    if (newPw.length < 8) return { label: "Zəif", pct: 33, color: "bg-red-500" };
    if (/[A-Z]/.test(newPw) && /[0-9]/.test(newPw)) {
      return { label: "Güclü", pct: 100, color: "bg-green-500" };
    }
    return { label: "Orta", pct: 66, color: "bg-amber-400" };
  })();

  const startTotp = useCallback(async () => {
    setMsg("");
    const res = await fetch("/api/admin/2fa/setup", { credentials: "include" });
    const j = (await res.json().catch(() => ({}))) as { data?: { qrDataUrl?: string; manualKey?: string } };
    if (!res.ok) {
      setMsg("2FA setup mümkün olmadı");
      return;
    }
    setTotpQr(j.data?.qrDataUrl ?? null);
    setManualKey(j.data?.manualKey ?? "");
  }, []);

  const confirmTotp = useCallback(async () => {
    setMsg("");
    const res = await fetch("/api/admin/2fa/verify-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code: totpCode }),
    });
    const j = (await res.json().catch(() => ({}))) as { data?: { backupCodes?: string[] } };
    if (!res.ok) {
      setMsg("Təsdiq alınmadı");
      return;
    }
    setBackupCodes(j.data?.backupCodes ?? []);
    setTotpQr(null);
    setMsg("2FA aktivdir");
  }, [totpCode]);

  const disableTotp = useCallback(async () => {
    setMsg("");
    const res = await fetch("/api/admin/2fa", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password: disablePw, code: disableCode }),
    });
    setMsg(res.ok ? "2FA söndürüldü" : "Xəta");
  }, [disablePw, disableCode]);

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profil & təhlükəsizlik</h1>
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
          {(
            [
              ["profile", "Profil", FaUser],
              ["password", "Şifrə", FaKey],
              ["security", "2FA", FaShieldAlt],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`flex items-center gap-2 px-3 py-2 text-sm border-b-2 -mb-px ${
                tab === k
                  ? "border-primary text-primary font-medium"
                  : "border-transparent text-gray-600 dark:text-gray-300"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        {msg ? <p className="text-sm text-gray-600 dark:text-gray-300">{msg}</p> : null}

        {tab === "profile" ? (
          <div className="space-y-3 rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
            <label className="block text-sm">
              <span className="text-gray-600 dark:text-gray-300">Display name</span>
              <input
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              <span className="text-gray-600 dark:text-gray-300">Email</span>
              <input
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              <span className="text-gray-600 dark:text-gray-300">Avatar URL</span>
              <input
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </label>
            <button
              type="button"
              onClick={() => void saveProfile()}
              className="rounded bg-primary px-4 py-2 text-white text-sm"
            >
              Saxla
            </button>
          </div>
        ) : null}

        {tab === "password" ? (
          <div className="space-y-3 rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
            <label className="block text-sm relative">
              <span>Cari şifrə</span>
              <input
                type={showCur ? "text" : "password"}
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 pr-10"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-2 top-7 text-gray-500"
                onClick={() => setShowCur(!showCur)}
                aria-label="toggle"
              >
                {showCur ? <FaEyeSlash /> : <FaEye />}
              </button>
            </label>
            <label className="block text-sm relative">
              <span>Yeni şifrə</span>
              <input
                type={showNew ? "text" : "password"}
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 pr-10"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-2 top-7 text-gray-500"
                onClick={() => setShowNew(!showNew)}
                aria-label="toggle"
              >
                {showNew ? <FaEyeSlash /> : <FaEye />}
              </button>
            </label>
            <div className="h-2 rounded bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div className={`h-full ${strength.color}`} style={{ width: `${strength.pct}%` }} />
            </div>
            <p className="text-xs text-gray-500">Güc: {strength.label}</p>
            <label className="block text-sm relative">
              <span>Təkrar</span>
              <input
                type={showCf ? "text" : "password"}
                className="mt-1 w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 pr-10"
                value={cfPw}
                onChange={(e) => setCfPw(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-2 top-7 text-gray-500"
                onClick={() => setShowCf(!showCf)}
                aria-label="toggle"
              >
                {showCf ? <FaEyeSlash /> : <FaEye />}
              </button>
            </label>
            <button
              type="button"
              onClick={() => void changePassword()}
              className="rounded bg-primary px-4 py-2 text-white text-sm"
            >
              Dəyiş
            </button>
          </div>
        ) : null}

        {tab === "security" ? (
          <div className="space-y-4 rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
            <div>
              <button type="button" className="rounded bg-primary px-4 py-2 text-white text-sm" onClick={() => void startTotp()}>
                2FA aktiv et (QR)
              </button>
              {totpQr ? (
                <div className="mt-4 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={totpQr} alt="QR" className="w-44 h-44" />
                  <p className="text-xs break-all">Manual: {manualKey}</p>
                  <input
                    className="w-full rounded border px-2 py-1 text-sm"
                    placeholder="6 rəqəm"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                  />
                  <button type="button" className="rounded bg-gray-900 text-white px-3 py-1 text-sm" onClick={() => void confirmTotp()}>
                    Təsdiqlə
                  </button>
                </div>
              ) : null}
              {backupCodes ? (
                <pre className="mt-2 text-xs bg-gray-100 dark:bg-gray-900 p-2 rounded">{backupCodes.join("\n")}</pre>
              ) : null}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
              <p className="text-sm font-medium">2FA söndür</p>
              <input
                type="password"
                className="w-full rounded border px-2 py-1 text-sm"
                placeholder="Şifrə"
                value={disablePw}
                onChange={(e) => setDisablePw(e.target.value)}
              />
              <input
                className="w-full rounded border px-2 py-1 text-sm"
                placeholder="TOTP və ya backup kod"
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value)}
              />
              <button type="button" className="text-sm text-red-600" onClick={() => void disableTotp()}>
                Deaktiv et
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
