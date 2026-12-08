import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCopy,
  Compass,
  Download,
  FileCheck2,
  Headphones,
  Lock,
  MessageCircle,
  Pencil,
  Play,
  Printer,
  Trophy,
  Upload,
} from "lucide-react";
import { COURSE, getAllVocabWords } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import {
  DAILY_GOAL,
  formatDateTime,
  getStreakNow,
  isUnitDone,
  pad2,
  todayKey,
} from "../../lib/utils";

const PASS_SCORE = 8;

function cefrTag(levelIdx: number): string {
  if (levelIdx <= 3) return "A1";
  if (levelIdx <= 6) return "A2";
  if (levelIdx <= 8) return "B1";
  return "B2";
}

export function CourseView() {
  const { progress, user, goTo, startExam, markUnitDone, setCertName, replaceProgress, updateProgress, playCorrect } = useApp();
  const [section, setSection] = useState<"path" | "guide" | "stats" | "backup">("path");
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupText, setBackupText] = useState("");
  const [backupMsg, setBackupMsg] = useState("");
  const [nameInput, setNameInput] = useState(progress.name ?? "");

  const levelStates = useMemo(() => {
    const states: {
      doneCount: number;
      totalUnits: number;
      allUnitsDone: boolean;
      examBest: number;
      examPassed: boolean;
      unlocked: boolean;
      completed: boolean;
    }[] = [];

    for (let i = 0; i < COURSE.length; i++) {
      const lv = COURSE[i];
      const doneCount = lv.units.filter((u) => isUnitDone(u, progress)).length;
      const totalUnits = lv.units.length;
      const allUnitsDone = doneCount === totalUnits;
      const examBest = progress.exam[String(i)] ?? 0;
      const examPassed = examBest >= PASS_SCORE;
      const prevCompleted = i === 0 ? true : states[i - 1].completed;
      const unlocked = prevCompleted;
      const completed = unlocked && allUnitsDone && examPassed;

      states.push({
        doneCount,
        totalUnits,
        allUnitsDone,
        examBest,
        examPassed,
        unlocked,
        completed,
      });
    }
    return states;
  }, [progress]);

  const activeLevelIdx = useMemo(() => {
    const idx = levelStates.findIndex((l) => l.unlocked && !l.completed);
    return idx >= 0 ? idx : COURSE.length - 1;
  }, [levelStates]);

  const [selectedLevel, setSelectedLevel] = useState<number>(activeLevelIdx);
  const currentLi = Math.min(selectedLevel, COURSE.length - 1);
  const currentLevel = COURSE[currentLi];
  const currentState = levelStates[currentLi];

  const stats = useMemo(() => {
    const total = levelStates.reduce((s, l) => s + l.totalUnits, 0);
    const done = levelStates.reduce((s, l) => s + l.doneCount, 0);
    const examsPassed = levelStates.filter((l) => l.examPassed).length;
    return {
      total,
      done,
      pct: total ? Math.round((done / total) * 100) : 0,
      examsPassed,
    };
  }, [levelStates]);

  const last7Days = useMemo(() => {
    const labels = ["ອາ", "ຈ", "ອ", "ພ", "ພຫ", "ສຸ", "ສ"];
    const out: { key: string; count: number; label: string }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
      out.push({ key: k, count: progress.days[k] ?? 0, label: labels[d.getDay()] });
    }
    return out;
  }, [progress.days]);

  const todayCount = progress.days[todayKey()] ?? 0;
  const streak = getStreakNow(progress);
  const allCompleted = levelStates.every((l) => l.completed);
  const totalWordsCount = useMemo(() => getAllVocabWords().length, []);
  const ringRadius = 32;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - stats.pct / 100);

  function handleExport() {
    const dump = JSON.stringify({ v: 2, t: Date.now(), prog: progress });
    setBackupOpen(true);
    setBackupText(dump);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(dump).then(
        () => setBackupMsg("ສຳເນົາຂໍ້ມູນໃສ່ຄລິບບອດແລ້ວ — ເອົາໄປວາງເກັບໄວ້ໄດ້ເລີຍ"),
        () => setBackupMsg("ກ໋ອບປີ້ຂໍ້ຄວາມໃນກ່ອງລຸ່ມນີ້ໄປເກັບໄວ້ (Ctrl+C)")
      );
    } else {
      setBackupMsg("ກ໋ອບປີ້ຂໍ້ຄວາມໃນກ່ອງລຸ່ມນີ້ໄປເກັບໄວ້ (Ctrl+C)");
    }
  }

  function handleImport() {
    if (!backupOpen || !backupText.trim()) {
      setBackupOpen(true);
      setBackupText("");
      setBackupMsg("ວາງຂໍ້ມູນສຳຮອງໃສ່ກ່ອງ ແລ້ວກົດ ນຳເຂົ້າ ອີກເທື່ອ");
      return;
    }
    try {
      const parsed = JSON.parse(backupText);
      const ok = replaceProgress(parsed);
      if (!ok) throw new Error("invalid");
      setBackupMsg("ນຳເຂົ້າຂໍ້ມູນສຳເລັດແລ້ວ!");
      setBackupOpen(false);
    } catch {
      setBackupMsg("ຂໍ້ມູນບໍ່ຖືກຕ້ອງ — ກະລຸນາວາງຂໍ້ຄວາມ JSON ທີ່ໄດ້ຈາກປຸ່ມ ສົ່ງອອກ");
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Vibrant Sky-Blue Owl Hero Banner + Circular Progress Ring Card */}
      <div className="hero-sky relative overflow-hidden rounded-lg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <svg viewBox="0 0 96 96" className="h-16 w-16 shrink-0 drop-shadow-sm sm:h-20 sm:w-20" aria-hidden="true">
              <ellipse cx="48" cy="64" rx="26" ry="22" fill="#1668E8" />
              <ellipse cx="48" cy="68" rx="15" ry="13" fill="#E0EEFF" />
              <circle cx="48" cy="40" r="22" fill="#2563EB" />
              <polygon points="29,28 24,16 37,22" fill="#1D4ED8" />
              <polygon points="67,28 72,16 59,22" fill="#1D4ED8" />
              <polygon points="48,9 24,18 48,26 72,18" fill="#1D1D1F" />
              <rect x="37" y="19" width="22" height="5" rx="2" fill="#1D1D1F" />
              <line x1="70" y1="19" x2="73" y2="30" stroke="#FF9F0A" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="73" cy="31" r="2.5" fill="#FF9F0A" />
              <circle cx="39" cy="40" r="7.5" fill="#FFF" stroke="#1D1D1F" strokeWidth="2.2" />
              <circle cx="57" cy="40" r="7.5" fill="#FFF" stroke="#1D1D1F" strokeWidth="2.2" />
              <line x1="46.5" y1="40" x2="49.5" y2="40" stroke="#1D1D1F" strokeWidth="2.2" />
              <circle cx="40" cy="40" r="3" fill="#1D1D1F" />
              <circle cx="58" cy="40" r="3" fill="#1D1D1F" />
              <polygon points="48,45 44,50 52,50" fill="#FF9F0A" />
            </svg>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#0F2A5F] dark:text-white sm:text-2xl">
                English Learning
              </h2>
              <p className="m-0 text-xs font-medium text-[#3B5998] dark:text-[#93C5FD] sm:text-sm">
                ຮຽນ • ຝຶກ • ພັດທະນາ (Learn • Practice • Improve)
              </p>
            </div>
          </div>
          <button className="btn text-xs" onClick={() => goTo("placement")}>
            <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
            ວັດລະດັບ CEFR
          </button>
        </div>

        {/* Circular Progress Ring Card */}
        <div className="card mt-4 flex flex-wrap items-center gap-4 p-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="var(--surface-2)"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="url(#progGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient id="progGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1668E8" />
                  <stop offset="100%" stopColor="#22C55E" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-base font-extrabold text-[var(--fg)] tabular-nums">
              {stats.pct}%
            </span>
          </div>

          <div className="min-w-[180px] flex-1">
            <div className="text-base font-bold">Pre-A1 → B2</div>
            <div className="mt-0.5 text-xs text-[var(--muted)] tabular-nums">
              {totalWordsCount} ຄຳສັບ · ຜ່ານແລ້ວ {stats.done}/{stats.total} ບົດ · ສອບຜ່ານ {stats.examsPassed}/{COURSE.length} ລະດັບ
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${Math.max(3, stats.pct)}%` }}
              />
            </div>
          </div>

          <button
            className="btn btn-primary px-4 py-2.5 text-sm"
            onClick={() => {
              setSelectedLevel(activeLevelIdx);
              setSection("path");
            }}
          >
            <Play className="h-4 w-4 fill-current" />
            ຮຽນຕໍ່ເລີຍ
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Apple Segmented Control — eliminates vertical page bloat */}
      <div className="pill-strip">
        <div className="segmented">
          <button
            className="segmented-btn"
            aria-pressed={section === "path"}
            onClick={() => setSection("path")}
          >
            ເສັ້ນທາງຮຽນ (10 ລະດັບ)
          </button>
          <button
            className="segmented-btn"
            aria-pressed={section === "guide"}
            onClick={() => setSection("guide")}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            ຄູ່ມືການຮຽນ
          </button>
          <button
            className="segmented-btn"
            aria-pressed={section === "stats"}
            onClick={() => setSection("stats")}
          >
            ສະຖິຕິ & ໃບປະກາດ
          </button>
          <button
            className="segmented-btn"
            aria-pressed={section === "backup"}
            onClick={() => setSection("backup")}
          >
            ສຳຮອງຂໍ້ມູນ
          </button>
        </div>
      </div>

      {/* Tab 1: Learning Path (Single-Level Focus) */}
      {section === "path" && currentLevel && currentState && (
        <div className="flex flex-col gap-3">
          {/* 2-Line Horizontal Level Picker (Level 1 / A1 ... Level 10 / B2) */}
          <div className="pill-strip card p-1.5">
            {COURSE.map((_, i) => {
              const st = levelStates[i];
              const isSelected = i === currentLi;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedLevel(i)}
                  aria-pressed={isSelected}
                  className={`flex shrink-0 cursor-pointer flex-col items-center rounded-md px-3.5 py-1.5 text-center transition-all active:scale-95 ${
                    isSelected
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "text-[var(--fg)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                    {!st.unlocked ? (
                      <Lock className="h-3 w-3 opacity-70" />
                    ) : st.completed ? (
                      <CheckCircle2 className={`h-3 w-3 ${isSelected ? "text-white" : "text-[var(--ok)]"}`} />
                    ) : null}
                    ລະດັບ {i + 1}
                  </span>
                  <span className={`text-[10px] font-semibold ${isSelected ? "text-white/85" : "text-[var(--muted)]"}`}>
                    {cefrTag(i)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Focused Active Level Card */}
          <div className="card flex flex-col gap-2 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
              <div className="flex items-center gap-2">
                {!currentState.unlocked ? (
                  <Lock className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                ) : currentState.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ok)]" />
                ) : null}
                <div>
                  <h2 className="text-base font-bold">{currentLevel.title}</h2>
                  <p className="text-xs text-[var(--muted)]">{currentLevel.desc}</p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-semibold text-[var(--muted)] tabular-nums">
                {currentState.doneCount} / {currentState.totalUnits} ບົດ
              </span>
            </div>

            {!currentState.unlocked ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--surface-2)] p-6 text-center">
                <Lock className="h-7 w-7 text-[var(--muted)]" />
                <div className="text-sm font-semibold">ລະດັບ {currentLi + 1} ຍັງລັອກຢູ່</div>
                <p className="max-w-sm text-xs text-[var(--muted)]">
                  ຕ້ອງຮຽນຈົບທຸກບົດ ແລະ ສອບຜ່ານ <strong>ລະດັບ {currentLi}</strong> (≥ 8/10) ກ່ອນ ຫຼື ກົດ <strong>ວັດລະດັບ CEFR</strong> ເພື່ອປົດລັອກຂ້າມລະດັບ.
                </p>
                <div className="mt-1 flex gap-2">
                  <button
                    className="btn btn-primary text-xs"
                    onClick={() => setSelectedLevel(activeLevelIdx)}
                  >
                    ໄປລະດັບປັດຈຸບັນ (ລະດັບ {activeLevelIdx + 1})
                  </button>
                  <button className="btn text-xs" onClick={() => goTo("placement")}>
                    ວັດລະດັບ CEFR
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-[var(--edge)]">
                {currentLevel.units.map((unit) => {
                  const done = isUnitDone(unit, progress);
                  return (
                    <div key={unit.id} className="flex flex-wrap items-center gap-3 py-2.5">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-[var(--ok)]" />
                        ) : (
                          <div className="h-2.5 w-2.5 rounded-full border border-[var(--muted)]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`text-sm font-medium ${done ? "text-[var(--ok)]" : ""}`}>
                          {unit.t}
                        </div>
                        <div className="text-xs text-[var(--muted)]">{unit.h}</div>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          className="btn px-2.5 py-1 text-xs"
                          onClick={() => goTo(unit.go.v, { cat: unit.go.cat, set: unit.go.set })}
                        >
                          <Play className="h-3 w-3" />
                          ໄປຮຽນ
                        </button>
                        {unit.manual && !done && (
                          <button
                            className="btn px-2.5 py-1 text-xs"
                            onClick={() => markUnitDone(unit.id, unit.t)}
                          >
                            <Check className="h-3 w-3" />
                            ຮຽນແລ້ວ
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Level Exam Row */}
                <div className="flex flex-wrap items-center gap-3 border-t-2 border-[var(--accent-soft)] pt-3">
                  {currentState.allUnitsDone ? (
                    <FileCheck2
                      className={`h-4 w-4 shrink-0 ${
                        currentState.examPassed ? "text-[var(--ok)]" : "text-[var(--mid)]"
                      }`}
                    />
                  ) : (
                    <Lock className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">ຂໍ້ສອບທ້າຍລະດັບ {currentLi + 1}</div>
                    <div className="text-xs text-[var(--muted)] tabular-nums">
                      {!currentState.allUnitsDone
                        ? `ຍັງອີກ ${currentState.totalUnits - currentState.doneCount} ບົດ ຈຶ່ງເປີດສອບໄດ້`
                        : currentState.examBest > 0
                        ? `ຄະແນນດີສຸດ ${currentState.examBest}/10 ${
                            currentState.examPassed ? "· ຜ່ານແລ້ວ" : "· ຕ້ອງໄດ້ 8/10"
                          }`
                        : "ຮຽນຄົບແລ້ວ! ສອບໃຫ້ໄດ້ 8/10 ເພື່ອປົດລັອກລະດັບຕໍ່ໄປ"}
                    </div>
                  </div>
                  <button
                    className={`btn px-3 py-1.5 text-xs ${
                      currentState.allUnitsDone && !currentState.examPassed ? "btn-primary" : ""
                    }`}
                    disabled={!currentState.allUnitsDone}
                    onClick={() => startExam(currentLi)}
                  >
                    {!currentState.allUnitsDone
                      ? "ລັອກຢູ່"
                      : currentState.examPassed
                      ? "ສອບອີກ"
                      : "ເລີ່ມສອບ"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Auto-Ticking Study Guide */}
      {section === "guide" && (() => {
        const today = todayKey();
        const dailyItems = [
          {
            id: `daily_${today}_srs`,
            title: "ທວນຄືນຄຳສັບເກົ່າ (SRS · 5 ນາທີ)",
            desc: "ເຂົ້າໜ້າ ທວນຄືນ ເພື່ອບໍ່ໃຫ້ລືມຄຳທີ່ເຄີຍຮຽນ",
            autoDone: false,
            action: () => goTo("review"),
          },
          {
            id: `daily_${today}_lesson`,
            title: "ຮຽນບົດໃໝ່ 1–2 ບົດໃນຫຼັກສູດ (15 ນາທີ)",
            desc: "ເກັບບົດຮຽນຕາມລຳດັບລະດັບປັດຈຸບັນ",
            autoDone: false,
            action: () => {
              setSelectedLevel(activeLevelIdx);
              setSection("path");
            },
          },
          {
            id: `daily_${today}_speak`,
            title: "ຝຶກເວົ້າ / ບົດສົນທະນາ Roleplay (5 ນາທີ)",
            desc: "ອອກສຽງດັງໆ ເພື່ອໃຫ້ປາກ ແລະ ຫູຄຸ້ນເຄີຍ",
            autoDone: false,
            action: () => goTo("dialogue"),
          },
          {
            id: `daily_${today}_goal`,
            title: `ຮຽນໃຫ້ຄົບເປົ້າໝາຍມື້ນີ້ (${todayCount}/${DAILY_GOAL})`,
            desc: "ຕິກອັດຕະໂນມັດເມື່ອຄົບ 20 ຂໍ້ ເພື່ອຮັກສາ Streak",
            autoDone: todayCount >= DAILY_GOAL,
            action: () => goTo("match"),
          },
        ];

        const prepSteps = [
          {
            title: "ຂັ້ນຕອນ 0.1 · ເຊື່ອມບັນຊີອີເມວ / Google",
            desc: "ບັນທຶກປະຫວັດການຮຽນ, XP ແລະ ຊິງຄ໌ຂ້າມອຸປະກອນອັດຕະໂນມັດ",
            done: Boolean(user),
            btnLabel: user ? "ເຊື່ອມແລ້ວ" : "ກົດປຸ່ມ Sync ດ້ານຊ້າຍ",
            onClick: undefined as (() => void) | undefined,
          },
          {
            title: "ຂັ້ນຕອນ 0.2 · ທົດສອບວັດລະດັບ CEFR (15 ຂໍ້)",
            desc: "ປະເມີນພື້ນຖານກ່ອນເລີ່ມ — ຖ້າມີພື້ນຖານແລ້ວສາມາດປົດລັອກຂ້າມລະດັບໄດ້",
            done: (progress.best.placement ?? 0) > 0,
            btnLabel: "ໄປວັດລະດັບ",
            onClick: () => goTo("placement"),
          },
        ];

        const toggleDaily = (id: string) => {
          updateProgress((draft) => {
            if (draft.done[id]) delete draft.done[id];
            else {
              draft.done[id] = Date.now();
              playCorrect(1);
            }
          });
        };

        return (
          <div className="flex flex-col gap-3.5">
            {/* Step 0: Preparation */}
            <div className="card flex flex-col gap-2 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                ຂັ້ນຕອນທີ 0 · ກ່ອນເລີ່ມຮຽນ (ຕິກອັດຕະໂນມັດ)
              </h3>
              <div className="divide-y divide-[var(--edge)]">
                {prepSteps.map((st) => (
                  <div key={st.title} className="flex flex-wrap items-center gap-3 py-2.5">
                    {st.done ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-[var(--muted)]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-semibold ${st.done ? "text-[var(--ok)] line-through" : ""}`}>
                        {st.title}
                      </div>
                      <div className="text-xs text-[var(--muted)]">{st.desc}</div>
                    </div>
                    {st.onClick && (
                      <button className="btn px-2.5 py-1 text-xs" onClick={st.onClick}>
                        <Play className="h-3 w-3" />
                        {st.btnLabel}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 10-Level Master Roadmap (Auto-ticks as you complete each level) */}
            <div className="card flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  ລຳດັບການຮຽນທັງ 10 ລະດັບ (Pre-A1 → B2)
                </h3>
                <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                  ຈົບແລ້ວ {levelStates.filter((l) => l.completed).length} / {COURSE.length} ລະດັບ
                </span>
              </div>
              <div className="divide-y divide-[var(--edge)]">
                {COURSE.map((lv, i) => {
                  const st = levelStates[i];
                  return (
                    <div key={lv.title} className="flex flex-wrap items-center gap-3 py-2.5">
                      {st.completed ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
                      ) : !st.unlocked ? (
                        <Lock className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-[var(--accent)]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            {cefrTag(i)}
                          </span>
                          <span
                            className={`text-sm font-semibold ${
                              st.completed ? "text-[var(--ok)] line-through" : ""
                            }`}
                          >
                            {lv.title}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--muted)] tabular-nums">
                          {lv.desc} · ({st.doneCount}/{st.totalUnits} ບົດ
                          {st.examPassed ? " · ສອບຜ່ານແລ້ວ ✓" : ""})
                        </div>
                      </div>
                      <button
                        className={`btn px-2.5 py-1 text-xs ${
                          st.unlocked && !st.completed ? "btn-primary" : ""
                        }`}
                        onClick={() => {
                          setSelectedLevel(i);
                          setSection("path");
                        }}
                      >
                        {st.completed ? "ເບິ່ງຄືນ" : st.unlocked ? "ໄປຮຽນ" : "ລັອກ"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Routine Interactive Checklist */}
            <div className="card flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  ຕາຕະລາງຝຶກປະຈຳວັນ (20–30 ນາທີ · ກົດຕິກເມື່ອເຮັດແລ້ວ)
                </h3>
                <span className="text-xs text-[var(--muted)] tabular-nums">{today}</span>
              </div>
              <div className="divide-y divide-[var(--edge)]">
                {dailyItems.map((item) => {
                  const checked = item.autoDone || Boolean(progress.done[item.id]);
                  return (
                    <div key={item.id} className="flex flex-wrap items-center gap-3 py-2.5">
                      <button
                        className="flex cursor-pointer items-center justify-center rounded p-0.5 transition-transform active:scale-90"
                        onClick={() => !item.autoDone && toggleDaily(item.id)}
                        aria-label={`ຕິກ ${item.title}`}
                      >
                        {checked ? (
                          <CheckCircle2 className="h-5 w-5 text-[var(--ok)]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[var(--muted)]" />
                        )}
                      </button>
                      <div
                        className="min-w-0 flex-1 cursor-pointer"
                        onClick={() => !item.autoDone && toggleDaily(item.id)}
                      >
                        <div className={`text-sm font-medium ${checked ? "text-[var(--ok)] line-through" : ""}`}>
                          {item.title}
                        </div>
                        <div className="text-xs text-[var(--muted)]">{item.desc}</div>
                      </div>
                      <button className="btn px-2.5 py-1 text-xs" onClick={item.action}>
                        <Play className="h-3 w-3" />
                        ເປີດ
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Tab 3: Stats, Certificate & Activity Log */}
      {section === "stats" && (
        <div className="flex flex-col gap-3.5">
          {/* Certificate */}
          {allCompleted ? (
            <div className="printable-cert card flex flex-col items-center gap-2 border-2 border-[var(--accent)] p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--accent)] text-[var(--accent)]">
                <Award className="h-7 w-7" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                ໃບປະກາດຈົບຫຼັກສູດ (Pre-A1 → B2)
              </div>
              {progress.name ? (
                <div className="font-print text-2xl font-bold text-[var(--accent)]">
                  {progress.name}
                </div>
              ) : (
                <div className="no-print flex gap-2">
                  <input
                    className="input-field text-center"
                    placeholder="ພິມຊື່ຂອງເຈົ້າ"
                    maxLength={40}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={() => setCertName(nameInput)}>
                    ບັນທຶກ
                  </button>
                </div>
              )}
              <div className="text-sm">
                ໄດ້ຮຽນຈົບ <strong>ຫຼັກສູດພາສາອັງກິດຄົບວົງຈອນ</strong> ທັງ {COURSE.length} ລະດັບ
              </div>
              <button
                className="no-print btn btn-primary mt-2 text-xs"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                ພິມ / ບັນທຶກເປັນ PDF
              </button>
            </div>
          ) : (
            <div className="card flex items-center gap-3 p-4">
              <Award className="h-5 w-5 shrink-0 text-[var(--muted)]" />
              <div className="text-xs text-[var(--muted)]">
                <strong className="text-[var(--fg)]">ໃບປະກາດ (ຍັງບໍ່ທັນໄດ້ຮັບ)</strong> — ຕ້ອງຜ່ານທຸກບົດ ({stats.done}/{stats.total}) ແລະ ສອບຜ່ານຄົບ {COURSE.length} ລະດັບ ({stats.examsPassed}/{COURSE.length})
              </div>
            </div>
          )}

          {/* 7-Day Goal Chart */}
          <div className="card flex flex-col gap-3 p-4">
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                ເປົ້າໝາຍປະຈຳວັນ ({todayCount}/{DAILY_GOAL})
              </h3>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                ຕິດກັນ <strong className="text-[var(--accent)]">{streak}</strong> ມື້ · ດີສຸດ{" "}
                {progress.best_streak ?? 0} ມື້
              </span>
            </div>
            <div className="flex items-end gap-2">
              {last7Days.map((d) => {
                const pc = Math.min(100, Math.round((d.count / DAILY_GOAL) * 100));
                return (
                  <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-12 w-full items-end">
                      <div
                        className="w-full rounded-md transition-all"
                        style={{
                          height: `${Math.max(8, pc)}%`,
                          backgroundColor: pc >= 100 ? "var(--ok)" : "var(--accent-soft)",
                        }}
                        title={`${d.key}: ${d.count}/${DAILY_GOAL}`}
                      />
                    </div>
                    <span className="text-[11px] text-[var(--muted)]">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Log */}
          <div className="card flex flex-col gap-2 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ປະຫວັດການຮຽນລ່າສຸດ
            </h3>
            {progress.log.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">ຍັງບໍ່ມີປະຫວັດ</p>
            ) : (
              <div className="divide-y divide-[var(--edge)]">
                {progress.log.slice(0, 12).map((row, idx) => (
                  <div key={`${row.t}-${idx}`} className="flex items-center gap-3 py-2 text-xs">
                    <time className="shrink-0 text-[var(--muted)] tabular-nums">
                      {formatDateTime(row.t)}
                    </time>
                    <span className={row.big ? "font-semibold text-[var(--ok)]" : ""}>{row.s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Backup & Restore */}
      {section === "backup" && (
        <div className="card flex flex-col gap-3 p-5">
          <h3 className="text-sm font-bold">ສຳຮອງ & ນຳເຂົ້າຂໍ້ມູນ (JSON)</h3>
          <p className="text-xs text-[var(--muted)]">
            ຂໍ້ມູນຖືກເກັບແບບ Offline-First ໃນ IndexedDB ແລະ Sync ຂຶ້ນ Server ຖ້າເຂົ້າສູ່ລະບົບ. ຍັງສາມາດສົ່ງອອກ ຫຼື ນຳເຂົ້າ JSON ຈາກເວີຊັນເກົ່າໄດ້.
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={handleExport}>
              <Download className="h-4 w-4" />
              ສົ່ງອອກ (JSON)
            </button>
            <button className="btn" onClick={handleImport}>
              <Upload className="h-4 w-4" />
              ນຳເຂົ້າ (JSON)
            </button>
          </div>
          {backupOpen && (
            <div className="flex flex-col gap-2">
              <textarea
                className="input-field w-full font-mono text-xs"
                rows={4}
                placeholder="ວາງຂໍ້ມູນ JSON ສຳຮອງທີ່ນີ້ ແລ້ວກົດ ນຳເຂົ້າ ອີກເທື່ອ"
                value={backupText}
                onChange={(e) => setBackupText(e.target.value)}
              />
              {backupText && (
                <button
                  className="btn self-start text-xs"
                  onClick={() => navigator.clipboard?.writeText(backupText)}
                >
                  <ClipboardCopy className="h-3.5 w-3.5" />
                  ສຳເນົາ
                </button>
              )}
            </div>
          )}
          {backupMsg && <div className="text-xs text-[var(--accent)]">{backupMsg}</div>}
        </div>
      )}

      {/* 5-Tile Quick-Skill Dock (Vocabulary, Listening, Speaking, Grammar, Quiz) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <button
          className="card flex cursor-pointer flex-col items-center gap-1.5 p-3.5 text-center transition-all hover:border-[var(--accent)] active:scale-95"
          onClick={() => goTo("cards")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-500/12 text-blue-600 dark:text-blue-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <span className="text-xs font-bold">ຄຳສັບ</span>
        </button>
        <button
          className="card flex cursor-pointer flex-col items-center gap-1.5 p-3.5 text-center transition-all hover:border-[var(--accent)] active:scale-95"
          onClick={() => goTo("dict")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
            <Headphones className="h-5 w-5" />
          </div>
          <span className="text-xs font-bold">ຟັງ</span>
        </button>
        <button
          className="card flex cursor-pointer flex-col items-center gap-1.5 p-3.5 text-center transition-all hover:border-[var(--accent)] active:scale-95"
          onClick={() => goTo("dialogue")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <MessageCircle className="h-5 w-5" />
          </div>
          <span className="text-xs font-bold">ເວົ້າ & ສົນທະນາ</span>
        </button>
        <button
          className="card flex cursor-pointer flex-col items-center gap-1.5 p-3.5 text-center transition-all hover:border-[var(--accent)] active:scale-95"
          onClick={() => goTo("grammar")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500/12 text-amber-600 dark:text-amber-400">
            <Pencil className="h-5 w-5" />
          </div>
          <span className="text-xs font-bold">ໄວຍາກອນ</span>
        </button>
        <button
          className="card col-span-2 flex cursor-pointer flex-col items-center gap-1.5 p-3.5 text-center transition-all hover:border-[var(--accent)] active:scale-95 sm:col-span-1"
          onClick={() => goTo("quiz")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-violet-500/12 text-violet-600 dark:text-violet-400">
            <Trophy className="h-5 w-5" />
          </div>
          <span className="text-xs font-bold">ທົດສອບ</span>
        </button>
      </div>
    </div>
  );
}
