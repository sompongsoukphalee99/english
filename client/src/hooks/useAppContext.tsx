import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  createEmptyProgress,
  normalizeProgress,
  type ProgressData,
  type UserPublic,
  type ViewId,
} from "@english/shared";
import { COURSE } from "../data";
import { api } from "../lib/api";
import { loadLocalProgress, saveLocalInk, saveLocalProgress } from "../lib/db";
import {
  loadSpeechSettings,
  saveSpeechSettings,
  speakText,
  stopSpeech,
  type Accent,
  type SpeechSettings,
} from "../lib/speech";
import { BOX_MS, DAILY_GOAL, dayBeforeKey, isUnitDone, todayKey } from "../lib/utils";
import { sfx } from "../lib/sfx";

export type SyncStatus = "local" | "offline" | "syncing" | "synced" | "error";

export interface GameToast {
  id: number;
  text: string;
  tone: "xp" | "combo" | "win";
}

interface AppContextValue {
  progress: ProgressData;
  ready: boolean;
  user: UserPublic | null;
  syncStatus: SyncStatus;
  view: ViewId;
  cat: string;
  writeSet: string;
  examLevel: number | null;
  speech: SpeechSettings;
  confettiTrigger: number;
  toast: GameToast | null;
  setView: (v: ViewId) => void;
  setCat: (cat: string) => void;
  setWriteSet: (set: string) => void;
  startExam: (levelIndex: number) => void;
  goTo: (v: ViewId, opts?: { cat?: string; set?: string }) => void;
  speak: (text: string, overrideRate?: number) => void;
  playCorrect: (combo?: number) => void;
  playWrong: () => void;
  playFanfare: () => void;
  awardXp: (amount: number, label?: string, tone?: "xp" | "combo" | "win") => void;
  celebrate: () => void;
  toggleMute: () => void;
  toggleRate: () => void;
  toggleAccent: () => void;
  updateProgress: (mutator: (draft: ProgressData) => void) => void;
  record: (key: string, score: number, summary: string, bumpCount?: number) => void;
  bumpDay: (count?: number) => void;
  toggleKnown: (word: string, forceKnown?: boolean) => void;
  markUnitDone: (unitId: string, title: string) => void;
  srsHit: (word: string, ok: boolean) => void;
  saveWritten: (word: string, score: number, strokes?: number[][][]) => void;
  setCertName: (name: string) => void;
  replaceProgress: (raw: unknown) => boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (email: string, password: string, displayName?: string) => Promise<string | null>;
  requestOtp: (email: string) => Promise<{ error?: string; devCode?: string; provider?: string }>;
  verifyOtp: (email: string, code: string, displayName?: string) => Promise<string | null>;
  updateProfile: (payload: { displayName?: string; avatarUrl?: string | null }) => Promise<string | null>;
  logout: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyDailyBump(draft: ProgressData, count = 1): void {
  const k = todayKey();
  draft.days[k] = (draft.days[k] ?? 0) + count;
  if (draft.days[k] >= DAILY_GOAL && draft.lastHit !== k) {
    draft.lastHit = k;
    draft.streak = draft.streakDay === dayBeforeKey(k) ? (draft.streak ?? 0) + 1 : 1;
    draft.streakDay = k;
    draft.best_streak = Math.max(draft.best_streak ?? 0, draft.streak);
  }
}

function checkCourseMilestones(draft: ProgressData): void {
  for (const level of COURSE) {
    for (const unit of level.units) {
      if (!draft.done[unit.id] && isUnitDone(unit, draft)) {
        draft.done[unit.id] = Date.now();
        draft.log.unshift({ t: Date.now(), s: `ຜ່ານບົດ: ${unit.t}`, big: 1 });
      }
    }
  }
  draft.log = draft.log.slice(0, 60);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ProgressData>(createEmptyProgress);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [view, setView] = useState<ViewId>("course");
  const [cat, setCat] = useState("greet");
  const [writeSet, setWriteSet] = useState("upper");
  const [examLevel, setExamLevel] = useState<number | null>(null);
  const [speech, setSpeech] = useState<SpeechSettings>(loadSpeechSettings);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [toast, setToast] = useState<GameToast | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const userRef = useRef(user);
  userRef.current = user;
  const syncTimerRef = useRef<number | null>(null);

  const syncWithServer = useCallback(async (dataToSync?: ProgressData) => {
    if (!userRef.current) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSyncStatus("offline");
      return;
    }
    setSyncStatus("syncing");
    const res = await api.syncProgress(dataToSync ?? progressRef.current);
    if (res.ok) {
      const merged = normalizeProgress(res.data.progress);
      setProgress(merged);
      await saveLocalProgress(merged);
      setSyncStatus("synced");
    } else if (res.error.code === "NETWORK_ERROR") {
      setSyncStatus("offline");
    } else {
      setSyncStatus("error");
    }
  }, []);

  const scheduleSync = useCallback(
    (nextProgress: ProgressData) => {
      if (!userRef.current) return;
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(() => {
        void syncWithServer(nextProgress);
      }, 1800);
    },
    [syncWithServer]
  );

  // Initial load from IndexedDB + check active session
  useEffect(() => {
    let active = true;
    (async () => {
      const local = await loadLocalProgress();
      if (!active) return;
      setProgress(local);
      setReady(true);

      const meRes = await api.me();
      if (!active) return;
      if (meRes.ok) {
        setUser(meRes.data.user);
        userRef.current = meRes.data.user;
        await syncWithServer(local);
      } else {
        setSyncStatus(navigator.onLine ? "local" : "offline");
      }
    })();

    const onOnline = () => {
      if (userRef.current) void syncWithServer();
      else setSyncStatus("local");
    };
    const onOffline = () => setSyncStatus("offline");
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      active = false;
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [syncWithServer]);

  const updateProgress = useCallback(
    (mutator: (draft: ProgressData) => void) => {
      setProgress((prev) => {
        const draft: ProgressData = structuredClone(prev);
        mutator(draft);
        checkCourseMilestones(draft);
        void saveLocalProgress(draft);
        scheduleSync(draft);
        return draft;
      });
    },
    [scheduleSync]
  );

  const record = useCallback(
    (key: string, score: number, summary: string, bumpCount = 1) => {
      updateProgress((draft) => {
        draft.best[key] = Math.max(draft.best[key] ?? 0, score);
        draft.log.unshift({ t: Date.now(), s: summary });
        draft.log = draft.log.slice(0, 60);
        if (bumpCount > 0) applyDailyBump(draft, bumpCount);
      });
    },
    [updateProgress]
  );

  const bumpDay = useCallback(
    (count = 1) => {
      updateProgress((draft) => {
        applyDailyBump(draft, count);
      });
    },
    [updateProgress]
  );

  const toggleKnown = useCallback(
    (word: string, forceKnown?: boolean) => {
      updateProgress((draft) => {
        const shouldKnow = forceKnown ?? !draft.known[word];
        if (shouldKnow) draft.known[word] = 1;
        else delete draft.known[word];
      });
    },
    [updateProgress]
  );

  const markUnitDone = useCallback(
    (unitId: string, title: string) => {
      updateProgress((draft) => {
        if (!draft.done[unitId]) {
          draft.done[unitId] = Date.now();
          draft.log.unshift({ t: Date.now(), s: `ຜ່ານບົດ: ${title}`, big: 1 });
          draft.log = draft.log.slice(0, 60);
          applyDailyBump(draft, 1);
        }
      });
    },
    [updateProgress]
  );

  const srsHit = useCallback(
    (word: string, ok: boolean) => {
      updateProgress((draft) => {
        const cur = draft.srs[word] ?? { box: 0, due: 0, wrong: 0, ok: 0 };
        const nextBox = ok ? Math.min(5, cur.box + 1) : 1;
        draft.srs[word] = {
          box: nextBox,
          due: Date.now() + BOX_MS[nextBox],
          wrong: cur.wrong + (ok ? 0 : 1),
          ok: cur.ok + (ok ? 1 : 0),
        };
        if (ok && nextBox >= 2) {
          draft.known[word] = 1;
        }
      });
    },
    [updateProgress]
  );

  const saveWritten = useCallback(
    (word: string, score: number, strokes?: number[][][]) => {
      updateProgress((draft) => {
        const prev = draft.written[word];
        draft.written[word] = {
          t: Date.now(),
          s: Math.max(prev?.s ?? 0, score),
          n: (prev?.n ?? 0) + 1,
        };
        applyDailyBump(draft, 1);
      });
      if (strokes && strokes.length > 0) {
        void saveLocalInk(word, strokes, score);
        if (userRef.current && navigator.onLine) {
          void api.saveInk(word, strokes, score);
        }
      }
    },
    [updateProgress]
  );

  const setCertName = useCallback(
    (name: string) => {
      updateProgress((draft) => {
        draft.name = name.trim();
      });
    },
    [updateProgress]
  );

  const replaceProgress = useCallback(
    (raw: unknown): boolean => {
      if (!raw || typeof raw !== "object") return false;
      const obj = raw as Record<string, unknown>;
      const data = obj.prog && typeof obj.prog === "object" ? obj.prog : obj;
      const d = data as Record<string, unknown>;
      if (!d.known && !d.best && !d.written && !d.done) return false;
      const normalized = normalizeProgress(data);
      setProgress(normalized);
      void saveLocalProgress(normalized);
      scheduleSync(normalized);
      return true;
    },
    [scheduleSync]
  );

  const goTo = useCallback((v: ViewId, opts?: { cat?: string; set?: string }) => {
    if (opts?.cat) setCat(opts.cat);
    if (opts?.set) setWriteSet(opts.set);
    setView(v);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const startExam = useCallback((levelIndex: number) => {
    setExamLevel(levelIndex);
    setView("exam");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const speak = useCallback(
    (text: string, overrideRate?: number) => {
      speakText(text, speech, overrideRate);
    },
    [speech]
  );

  const playCorrect = useCallback((combo = 1) => sfx.correct(speech.muted, combo), [speech.muted]);
  const playWrong = useCallback(() => sfx.wrong(speech.muted), [speech.muted]);
  const playFanfare = useCallback(() => sfx.fanfare(speech.muted), [speech.muted]);

  const celebrate = useCallback(() => {
    setConfettiTrigger((n) => n + 1);
    sfx.fanfare(speech.muted);
  }, [speech.muted]);

  const awardXp = useCallback(
    (amount: number, label?: string, tone: "xp" | "combo" | "win" = "xp") => {
      if (amount > 0) {
        updateProgress((draft) => {
          draft.best.game_xp = (draft.best.game_xp ?? 0) + amount;
        });
      }
      const msg = label ? `+${amount} XP · ${label}` : `+${amount} XP`;
      const id = Date.now();
      setToast({ id, text: msg, tone });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, 1700);
    },
    [updateProgress]
  );

  const toggleMute = useCallback(() => {
    setSpeech((prev) => {
      const next = { ...prev, muted: !prev.muted };
      if (next.muted) stopSpeech();
      saveSpeechSettings(next);
      return next;
    });
  }, []);

  const toggleRate = useCallback(() => {
    setSpeech((prev) => {
      const next = { ...prev, rate: prev.rate < 0.85 ? 0.95 : 0.72 };
      saveSpeechSettings(next);
      return next;
    });
  }, []);

  const toggleAccent = useCallback(() => {
    setSpeech((prev) => {
      const nextAccent: Accent = prev.accent === "en-US" ? "en-GB" : "en-US";
      const next = { ...prev, accent: nextAccent };
      saveSpeechSettings(next);
      return next;
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      const res = await api.login({ email, password });
      if (!res.ok) return res.error.message;
      setUser(res.data.user);
      userRef.current = res.data.user;
      await syncWithServer(progressRef.current);
      return null;
    },
    [syncWithServer]
  );

  const register = useCallback(
    async (email: string, password: string, displayName?: string): Promise<string | null> => {
      const res = await api.register({ email, password, displayName });
      if (!res.ok) return res.error.message;
      setUser(res.data.user);
      userRef.current = res.data.user;
      await syncWithServer(progressRef.current);
      return null;
    },
    [syncWithServer]
  );

  const requestOtp = useCallback(async (email: string) => {
    const res = await api.requestOtp(email);
    if (!res.ok) return { error: res.error.message };
    return { devCode: res.data.devCode, provider: res.data.provider };
  }, []);

  const verifyOtp = useCallback(
    async (email: string, code: string, displayName?: string): Promise<string | null> => {
      const res = await api.verifyOtp({ email, code, displayName });
      if (!res.ok) return res.error.message;
      setUser(res.data.user);
      userRef.current = res.data.user;
      await syncWithServer(progressRef.current);
      return null;
    },
    [syncWithServer]
  );

  const updateProfile = useCallback(
    async (payload: { displayName?: string; avatarUrl?: string | null }): Promise<string | null> => {
      const res = await api.updateProfile(payload);
      if (!res.ok) return res.error.message;
      setUser(res.data.user);
      userRef.current = res.data.user;
      return null;
    },
    []
  );

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    userRef.current = null;
    setSyncStatus(navigator.onLine ? "local" : "offline");
  }, []);

  return (
    <AppContext.Provider
      value={{
        progress,
        ready,
        user,
        syncStatus,
        view,
        cat,
        writeSet,
        examLevel,
        speech,
        confettiTrigger,
        toast,
        setView,
        setCat,
        setWriteSet,
        startExam,
        goTo,
        speak,
        playCorrect,
        playWrong,
        playFanfare,
        awardXp,
        celebrate,
        toggleMute,
        toggleRate,
        toggleAccent,
        updateProgress,
        record,
        bumpDay,
        toggleKnown,
        markUnitDone,
        srsHit,
        saveWritten,
        setCertName,
        replaceProgress,
        login,
        register,
        requestOtp,
        verifyOtp,
        updateProfile,
        logout,
        syncNow: () => syncWithServer(),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
