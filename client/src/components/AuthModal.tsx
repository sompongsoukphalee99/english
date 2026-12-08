import React, { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, LogOut, Mail, X } from "lucide-react";
import { useApp } from "../hooks/useAppContext";
import { api } from "../lib/api";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "register" | "otp";

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { user, login, register, requestOtp, verifyOtp, logout, syncNow, syncStatus } = useApp();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleStatus, setGoogleStatus] = useState<{ configured: boolean; redirectUri: string } | null>(null);

  useEffect(() => {
    if (!open || user) return;
    api.googleAuthStatus().then((res) => {
      if (res.ok) setGoogleStatus(res.data);
    });
  }, [open, user]);

  function handleGoogleClick() {
    setError(null);
    setInfo(null);
    if (googleStatus && !googleStatus.configured) {
      setInfo(
        `ຍັງບໍ່ທັນໄດ້ຕັ້ງຄ່າ GOOGLE_CLIENT_ID ແລະ GOOGLE_CLIENT_SECRET ໃນໄຟລ໌ .env (Redirect URI: ${googleStatus.redirectUri})`
      );
      return;
    }
    window.location.href = "/api/auth/google";
  }

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);

    if (mode === "otp") {
      if (!otpSent) {
        const res = await requestOtp(email);
        setBusy(false);
        if (res.error) {
          setError(res.error);
        } else {
          setOtpSent(true);
          setInfo(
            res.devCode
              ? `ສົ່ງລະຫັດແລ້ວ (ໂໝດທົດສອບ — ລະຫັດ OTP ແມ່ນ: ${res.devCode})`
              : "ສົ່ງລະຫັດ OTP 6 ຫຼັກໄປທີ່ອີເມວຂອງເຈົ້າແລ້ວ ກະລຸນາກວດກ່ອງຈົດໝາຍ"
          );
        }
        return;
      }

      const err = await verifyOtp(email, otpCode, displayName || undefined);
      setBusy(false);
      if (err) {
        setError(err);
      } else {
        setOtpCode("");
        setOtpSent(false);
        onClose();
      }
      return;
    }

    const err =
      mode === "login"
        ? await login(email, password)
        : await register(email, password, displayName || undefined);
    setBusy(false);
    if (err) {
      setError(err);
    } else {
      setPassword("");
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-6"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold">
              {user
                ? "ບັນຊີອີເມວ & ປະຫວັດການຮຽນ"
                : mode === "login"
                ? "ເຂົ້າສູ່ລະບົບດ້ວຍອີເມວ"
                : mode === "register"
                ? "ສະໝັກບັນຊີດ້ວຍອີເມວ"
                : "ເຂົ້າສູ່ລະບົບດ້ວຍລະຫັດ OTP"}
            </h2>
          </div>
          <button className="btn p-1.5" onClick={onClose} aria-label="ປິດ">
            <X className="h-4 w-4" />
          </button>
        </div>

        {user ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-md border border-[var(--edge)] bg-[var(--surface-2)] p-4">
              <div className="text-sm font-bold">{user.displayName}</div>
              <div className="text-xs text-[var(--muted)]">{user.email || `@${user.username}`}</div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ok)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {syncStatus === "synced"
                  ? "ບັນທຶກ & ຊິງຄ໌ປະຫວັດການຮຽນອັດຕະໂນມັດແລ້ວ"
                  : syncStatus === "syncing"
                  ? "ກຳລັງຊິງຄ໌ປະຫວັດ..."
                  : syncStatus === "offline"
                  ? "ອອບໄລນ໌ (ຈະຊິງຄ໌ອັດຕະໂນມັດເມື່ອມີເນັດ)"
                  : "ພ້ອມຊິງຄ໌ຂ້າມອຸປະກອນ"}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1" onClick={() => void syncNow()}>
                ຊິງຄ໌ປະຫວັດຕອນນີ້
              </button>
              <button
                className="btn"
                onClick={async () => {
                  await logout();
                  onClose();
                }}
              >
                <LogOut className="h-4 w-4" />
                ອອກຈາກລະບົບ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <p className="text-xs text-[var(--muted)]">
              ເຂົ້າສູ່ລະບົບດ້ວຍ Google ຫຼື ອີເມວ ເພື່ອບັນທຶກປະຫວັດການຮຽນ, ຄະແນນ XP ແລະ ຊິງຄ໌ຂ້າມອຸປະກອນອັດຕະໂນມັດ.
            </p>

            {/* Google Shortcut Button */}
            <button
              type="button"
              className="btn w-full justify-center py-2.5 font-semibold"
              onClick={handleGoogleClick}
            >
              <GoogleIcon />
              <span>ດຳເນີນການຕໍ່ດ້ວຍ Google</span>
            </button>

            <div className="flex items-center gap-2 text-[11px] text-[var(--muted)]">
              <div className="h-px flex-1 bg-[var(--edge)]" />
              <span>ຫຼື ໃຊ້ອີເມວ</span>
              <div className="h-px flex-1 bg-[var(--edge)]" />
            </div>

            <div className="segmented w-full">
              <button
                type="button"
                className="segmented-btn flex-1"
                aria-pressed={mode === "login"}
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfo(null);
                }}
              >
                ເຂົ້າສູ່ລະບົບ
              </button>
              <button
                type="button"
                className="segmented-btn flex-1"
                aria-pressed={mode === "register"}
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setInfo(null);
                }}
              >
                ສະໝັກໃໝ່
              </button>
              <button
                type="button"
                className="segmented-btn flex-1"
                aria-pressed={mode === "otp"}
                onClick={() => {
                  setMode("otp");
                  setOtpSent(false);
                  setError(null);
                  setInfo(null);
                }}
              >
                <KeyRound className="h-3.5 w-3.5" />
                OTP
              </button>
            </div>

            <input
              className="input-field w-full"
              type="email"
              placeholder="ອີເມວຂອງເຈົ້າ (ເຊັ່ນ name@gmail.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            {(mode === "register" || (mode === "otp" && otpSent)) && (
              <input
                className="input-field w-full"
                placeholder="ຊື່ສະແດງ (ບໍ່ໃສ່ກໍໄດ້)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            )}

            {mode !== "otp" && (
              <input
                className="input-field w-full"
                type="password"
                placeholder="ລະຫັດຜ່ານ (ຢ່າງໜ້ອຍ 6 ຕົວ)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
              />
            )}

            {mode === "otp" && otpSent && (
              <input
                className="input-field w-full text-center font-mono text-lg tracking-widest"
                placeholder="ລະຫັດ OTP 6 ຫຼັກ"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                required
              />
            )}

            {info && (
              <div className="rounded-md bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--accent)]">
                {info}
              </div>
            )}

            {error && (
              <div className="rounded-md bg-[var(--bad-soft)] px-3 py-2 text-xs text-[var(--bad)]">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary mt-1 w-full" disabled={busy}>
              {busy
                ? "ກຳລັງດຳເນີນການ..."
                : mode === "login"
                ? "ເຂົ້າສູ່ລະບົບ"
                : mode === "register"
                ? "ສ້າງບັນຊີດ້ວຍອີເມວ"
                : otpSent
                ? "ຢືນຢັນລະຫັດ OTP"
                : "ສົ່ງລະຫັດ OTP ໄປທີ່ອີເມວ"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
