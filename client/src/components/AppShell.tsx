import React, { useMemo, useState } from "react";
import {
  AudioLines,
  BookOpen,
  BookText,
  CheckCircle2,
  Cloud,
  CloudOff,
  Code2,
  Compass,
  Ear,
  Flame,
  Gamepad2,
  Gauge,
  GraduationCap,
  Hash,
  HelpCircle,
  Keyboard,
  Layers,
  ListChecks,
  MessageSquare,
  Mic,
  Moon,
  PenTool,
  Puzzle,
  RefreshCw,
  Search,
  Sparkles,
  SpellCheck,
  Star,
  Sun,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import type { ViewId } from "@english/shared";
import { getAllVocabWords } from "../data";
import { useApp } from "../hooks/useAppContext";
import { useTheme } from "../hooks/useTheme";
import { computePlayerRank } from "../lib/gamify";
import { DAILY_GOAL, getDueSrsWords, getStreakNow, todayKey } from "../lib/utils";
import { AuthModal } from "./AuthModal";
import { ConfettiBurst } from "./ConfettiBurst";
import { TeacherMascot } from "./TeacherMascot";

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "main",
    label: "ຫຼັກສູດ & ທວນຄືນ",
    shortLabel: "ຫຼັກສູດ",
    icon: GraduationCap,
    items: [
      { id: "course", label: "ຫຼັກສູດ", icon: GraduationCap },
      { id: "placement", label: "ວັດລະດັບ CEFR", icon: Compass },
      { id: "review", label: "ທວນຄືນ", icon: RefreshCw },
      { id: "find", label: "ຄົ້ນຫາຄຳ", icon: Search },
    ],
  },
  {
    id: "skills",
    label: "ຝຶກທັກສະ",
    shortLabel: "ທັກສະ",
    icon: MessageSquare,
    items: [
      { id: "dialogue", label: "ບົດສົນທະນາ", icon: MessageSquare },
      { id: "tutor", label: "AI Tutor", icon: Sparkles },
      { id: "write", label: "ຝຶກຂຽນ", icon: PenTool },
      { id: "type", label: "ຝຶກພິມ", icon: Keyboard },
      { id: "speak", label: "ຝຶກເວົ້າ", icon: Mic },
      { id: "dict", label: "ຂຽນຕາມຄຳບອກ", icon: Ear },
      { id: "num", label: "ຝຶກຕົວເລກ", icon: Hash },
      { id: "code", label: "ຂຽນໂຄ້ດ", icon: Code2 },
    ],
  },
  {
    id: "vocab",
    label: "ຄຳສັບ & ທົດສອບ",
    shortLabel: "ຄຳສັບ",
    icon: Layers,
    items: [
      { id: "match", label: "ເກມຈັບຄູ່ 60s", icon: Gamepad2 },
      { id: "cards", label: "ບັດຄຳສັບ", icon: Layers },
      { id: "verbs", label: "ກິລິຍາ 3 ຊ່ອງ", icon: ListChecks },
      { id: "spell", label: "ພິມສະກົດ", icon: SpellCheck },
      { id: "quiz", label: "ຖາມ-ຕອບ", icon: HelpCircle },
    ],
  },
  {
    id: "grammar",
    label: "ສຽງ, ອ່ານ & ໄວຍາກອນ",
    shortLabel: "ໄວຍາກອນ",
    icon: BookText,
    items: [
      { id: "phonic", label: "ສະຫຼະ-ສຽງ", icon: AudioLines },
      { id: "build", label: "ສ້າງປະໂຫຍກ", icon: Puzzle },
      { id: "grammar", label: "ໄວຍາກອນ", icon: BookText },
      { id: "read", label: "ບົດອ່ານ", icon: BookOpen },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    progress,
    user,
    syncStatus,
    view,
    setView,
    speech,
    confettiTrigger,
    toast,
    toggleMute,
    toggleRate,
    toggleAccent,
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [authOpen, setAuthOpen] = useState(false);

  const activeGroup = useMemo(() => {
    return NAV_GROUPS.find((g) => g.items.some((it) => it.id === view)) ?? NAV_GROUPS[0];
  }, [view]);

  const activeItem = useMemo(() => {
    for (const g of NAV_GROUPS) {
      const found = g.items.find((it) => it.id === view);
      if (found) return found;
    }
    return { id: "exam" as ViewId, label: "ຂໍ້ສອບທ້າຍລະດັບ", icon: GraduationCap };
  }, [view]);

  const totalWords = useMemo(() => getAllVocabWords().length, []);
  const knownCount = Object.keys(progress.known).length;
  const knownPct = totalWords ? Math.round((knownCount / totalWords) * 100) : 0;
  const dueCount = getDueSrsWords(progress).length;
  const todayCount = progress.days[todayKey()] ?? 0;
  const hitGoal = todayCount >= DAILY_GOAL;
  const streak = getStreakNow(progress);
  const rank = useMemo(() => computePlayerRank(progress), [progress]);

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop macOS / iPadOS Translucent Sidebar */}
      <aside className="apple-sidebar hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen">
        {/* Brand with Owl Mascot */}
        <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 p-1 shadow-sm ring-1 ring-white/25">
            <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
              <circle cx="32" cy="34" r="20" fill="#2563EB" />
              <polygon points="18,22 14,12 25,18" fill="#1E40AF" />
              <polygon points="46,22 50,12 39,18" fill="#1E40AF" />
              <polygon points="32,7 14,15 32,22 50,15" fill="#1D1D1F" />
              <circle cx="25" cy="34" r="6.5" fill="#FFF" stroke="#1D1D1F" strokeWidth="2" />
              <circle cx="39" cy="34" r="6.5" fill="#FFF" stroke="#1D1D1F" strokeWidth="2" />
              <circle cx="25.5" cy="34" r="2.6" fill="#1D1D1F" />
              <circle cx="39.5" cy="34" r="2.6" fill="#1D1D1F" />
              <polygon points="32,39 28.5,43.5 35.5,43.5" fill="#FF9F0A" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-white">ຝຶກພາສາອັງກິດ</div>
            <div className="truncate text-[11px] text-white/75">Pre-A1 → B2 · {totalWords} ຄຳ</div>
          </div>
        </div>

        {/* Grouped Navigation List */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-2.5 py-1">
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="mb-3.5">
              <div className="mb-1 px-2.5 text-[11px] font-semibold tracking-wide text-white/60">
                {group.label}
              </div>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setView(item.id)}
                      aria-pressed={active}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium transition-all active:scale-[0.98] ${
                        active
                          ? "bg-white/22 text-white font-semibold shadow-sm ring-1 ring-white/20"
                          : "text-white/85 hover:bg-white/12 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-white" : "text-white/75"
                        }`}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.id === "review" && dueCount > 0 && (
                        <span className="rounded-full bg-[#FF9F0A] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                          {dueCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer: Gold Star XP Level + Daily Streak + Sync */}
        <div className="border-t border-white/15 bg-black/10 p-3">
          <div className="mb-1.5 flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF9F0A] text-white shadow-sm">
              <Star className="h-4 w-4 fill-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-xs text-white">
                <span className="font-bold">Lv.{rank.level}</span>
                <span className="text-[11px] font-semibold text-white/85 tabular-nums">
                  {rank.xp} XP
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-[#38BDF8] transition-all duration-300"
                  style={{ width: `${Math.max(8, rank.pct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mb-2 mt-2 flex items-center justify-between text-[11px] text-white/80">
            <span className="inline-flex items-center gap-1 font-medium">
              {hitGoal ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />
              ) : (
                <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
              )}
              <span className="tabular-nums">
                ມື້ນີ້ {todayCount}/{DAILY_GOAL}
              </span>
            </span>
            <span className="tabular-nums">{streak} ມື້ຕິດກັນ</span>
          </div>

          <button
            className="flex w-full cursor-pointer items-center justify-between rounded-md border border-white/20 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 active:scale-[0.98]"
            onClick={() => setAuthOpen(true)}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              {syncStatus === "offline" ? (
                <CloudOff className="h-3.5 w-3.5 text-white/70" />
              ) : user ? (
                <Cloud className="h-3.5 w-3.5 text-[#4ADE80]" />
              ) : (
                <User className="h-3.5 w-3.5 text-white" />
              )}
              <span className="truncate">{user ? user.displayName : "Sync ບັນຊີ"}</span>
            </span>
            <span className="text-[10px] text-white/75">
              {syncStatus === "synced" ? "Synced" : syncStatus === "offline" ? "Offline" : "Local"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Translucent Top Bar (Full-width) */}
        <header className="apple-glass sticky top-0 z-20 border-b">
          <div className="flex h-13 w-full items-center justify-between gap-2 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-[11px] font-extrabold text-white lg:hidden">
                EN
              </div>
              <h1 className="truncate text-base font-bold sm:text-lg">{activeItem.label}</h1>
              <span className="hidden rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)] tabular-nums sm:inline-flex">
                Lv.{rank.level} · {rank.xp} XP
              </span>
              <span className="hidden rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)] tabular-nums md:inline-flex">
                {knownCount}/{totalWords} ຄຳ ({knownPct}%)
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                className="btn px-2 py-1 text-xs"
                onClick={toggleAccent}
                title="ສະຫຼັບສຳນຽງ US / UK"
              >
                {speech.accent === "en-US" ? "US" : "UK"}
              </button>
              <button
                className="btn px-2 py-1 text-xs"
                onClick={toggleRate}
                title="ປັບຄວາມໄວສຽງອ່ານ"
              >
                <Gauge className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{speech.rate < 0.85 ? "0.75x" : "1.0x"}</span>
              </button>
              <button
                className="btn px-2 py-1 text-xs"
                onClick={toggleMute}
                aria-pressed={speech.muted}
                title={speech.muted ? "ເປີດສຽງ" : "ປິດສຽງ"}
              >
                {speech.muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[var(--bad)]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                )}
              </button>
              <button
                className="btn px-2 py-1 text-xs"
                onClick={toggleTheme}
                title="ສະຫຼັບ Dark / Light Mode"
              >
                {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
              <button
                className="btn px-2 py-1 text-xs lg:hidden"
                onClick={() => setAuthOpen(true)}
                title="ບັນຊີ & Sync"
              >
                {user ? (
                  <Cloud className="h-3.5 w-3.5 text-[var(--ok)]" />
                ) : (
                  <User className="h-3.5 w-3.5 text-[var(--accent)]" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Single-Row Sub-mode Strip */}
          {activeGroup.items.length > 1 && (
            <div className="pill-strip border-t border-[var(--edge)] px-3.5 py-2 lg:hidden">
              {activeGroup.items.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    className="chip"
                    aria-pressed={active}
                    onClick={() => setView(item.id)}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* Full-Width Focused Workspace */}
        <main className="flex w-full flex-1 flex-col gap-3.5 px-4 pb-24 pt-4 sm:px-6 lg:pb-8">
          <TeacherMascot />
          {children}
        </main>
      </div>

      {/* Mobile iOS Translucent Bottom Tab Bar */}
      <nav
        aria-label="ເມນູຫຼັກ"
        className="apple-glass fixed inset-x-0 bottom-0 z-30 border-t lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="grid grid-cols-4 px-2 py-1.5">
          {NAV_GROUPS.map((group) => {
            const Icon = group.icon;
            const active = group.id === activeGroup.id;
            return (
              <button
                key={group.id}
                onClick={() => {
                  if (!group.items.some((it) => it.id === view)) {
                    setView(group.items[0].id);
                  }
                }}
                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-medium transition-transform active:scale-95 ${
                  active ? "text-[var(--accent)] font-semibold" : "text-[var(--muted)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{group.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <ConfettiBurst trigger={confettiTrigger} />
      {toast && (
        <div
          key={toast.id}
          className="animate-pop pointer-events-none fixed right-4 top-16 z-50 flex items-center gap-1.5 rounded-md border border-[var(--accent)] bg-[var(--paper)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] shadow-md"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
