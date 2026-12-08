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
  Eye,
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
  const [previewCert, setPreviewCert] = useState(false);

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

  const activeLevel = COURSE[activeLevelIdx];
  const activeState = levelStates[activeLevelIdx];
  const nextContinueUnit = useMemo(
    () => activeLevel.units.find((u) => !isUnitDone(u, progress)) ?? null,
    [activeLevel, progress]
  );

  function handleContinueLearning() {
    if (nextContinueUnit) {
      goTo(nextContinueUnit.go.v, {
        cat: nextContinueUnit.go.cat,
        set: nextContinueUnit.go.set,
      });
      return;
    }
    if (!activeState.examPassed) {
      setSelectedLevel(activeLevelIdx);
      setSection("path");
      startExam(activeLevelIdx);
      return;
    }
    setSection("stats");
  }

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
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--hero-title)] sm:text-2xl">
              English Learning
            </h2>
            <p className="m-0 text-xs font-medium text-[var(--hero-sub)] sm:text-sm">
              ຮຽນ • ຝຶກ • ພັດທະນາ (Learn • Practice • Improve)
            </p>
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
            onClick={handleContinueLearning}
            title={
              nextContinueUnit
                ? `ບົດຕໍ່ໄປ: ${nextContinueUnit.t}`
                : !activeState.examPassed
                ? `ເລີ່ມສອບທ້າຍລະດັບ ${activeLevelIdx + 1}`
                : "ເບິ່ງໃບປະກາດຈົບຫຼັກສູດ"
            }
          >
            <Play className="h-4 w-4 fill-current" />
            {nextContinueUnit
              ? "ຮຽນຕໍ່ເລີຍ"
              : !activeState.examPassed
              ? `ສອບລະດັບ ${activeLevelIdx + 1}`
              : "ເບິ່ງໃບປະກາດ"}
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
          {/* Full-Width Even 10-Level Grid Picker (5x2 mobile, 10x1 desktop) */}
          <div className="card grid grid-cols-5 gap-1.5 p-2 lg:grid-cols-10">
            {COURSE.map((_, i) => {
              const st = levelStates[i];
              const isSelected = i === currentLi;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedLevel(i)}
                  aria-pressed={isSelected}
                  className={`flex w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border px-2 py-2 text-center transition-all active:scale-95 ${
                    isSelected
                      ? "border-transparent bg-[var(--accent)] text-white shadow-sm"
                      : st.completed
                      ? "border-[var(--ok)]/30 bg-[var(--ok-soft)] text-[var(--ok)] hover:border-[var(--ok)]"
                      : st.unlocked
                      ? "border-[var(--edge)] bg-[var(--surface-2)] text-[var(--fg)] hover:border-[var(--accent)]"
                      : "border-transparent bg-transparent text-[var(--muted)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                    {!st.unlocked ? (
                      <Lock className="h-3 w-3 opacity-65" />
                    ) : st.completed ? (
                      <CheckCircle2 className={`h-3 w-3 ${isSelected ? "text-white" : "text-[var(--ok)]"}`} />
                    ) : null}
                    ລະດັບ {i + 1}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-[var(--paper)]/70 text-[var(--muted)]"
                    }`}
                  >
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
          {/* Modern-Luxury English Certificate (Official or Preview Mode) */}
          {allCompleted || previewCert ? (
            <div className="printable-cert relative overflow-hidden rounded-lg border border-[#C8A24A]/60 bg-[#FCFBF7] text-[#0B1F3B] shadow-lg dark:bg-[#0D1524] dark:text-[#F8FAFC]">
              {/* Top Luxury Navy & Gold Accent Bar */}
              <div className="h-2.5 w-full bg-gradient-to-r from-[#0B1F3B] via-[#C8A24A] to-[#0B1F3B]" />

              {/* Inner Gold Architectural Frame */}
              <div className="relative m-3 rounded border border-[#C8A24A]/45 p-6 text-center sm:m-5 sm:p-10">
                {/* Corner Accents */}
                <div className="pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-[#C8A24A]" />
                <div className="pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-[#C8A24A]" />
                <div className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-[#C8A24A]" />
                <div className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-[#C8A24A]" />

                {!allCompleted && (
                  <div className="no-print absolute right-4 top-4 rounded border border-[#C8A24A]/50 bg-[#C8A24A]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#9A7420] dark:text-[#E5C77B]">
                    Preview Mode
                  </div>
                )}

                <div className="mx-auto flex max-w-2xl flex-col items-center gap-3.5">
                  {/* Brand Eyebrow */}
                  <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9A7420] dark:text-[#E5C77B]">
                    Lao English Trainer · International Standard
                  </div>

                  {/* Main Title */}
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-bold uppercase tracking-[0.14em] text-[#0B1F3B] dark:text-white sm:text-4xl">
                      Certificate
                    </h2>
                    <div className="text-xs font-semibold uppercase tracking-[0.32em] text-[#475569] dark:text-[#94A3B8]">
                      of Achievement
                    </div>
                  </div>

                  <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#C8A24A] to-transparent" />

                  <div className="text-xs font-medium uppercase tracking-[0.18em] text-[#64748B] dark:text-[#94A3B8]">
                    This certificate is proudly presented to
                  </div>

                  {/* Recipient Name */}
                  {allCompleted && !progress.name ? (
                    <div className="no-print flex gap-2">
                      <input
                        className="input-field text-center"
                        placeholder="Enter your full name in English"
                        maxLength={40}
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                      />
                      <button className="btn btn-primary" onClick={() => setCertName(nameInput)}>
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="border-b border-[#C8A24A]/70 px-8 pb-1.5 font-cursive text-4xl font-bold text-[#0B1F3B] dark:text-[#F5D78E] sm:text-5xl">
                      {progress.name || user?.displayName || "Sompong Soukphalee"}
                    </div>
                  )}

                  {/* Citation */}
                  <p className="m-0 max-w-xl text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1] sm:text-sm">
                    For successfully completing the{" "}
                    <strong className="text-[#0B1F3B] dark:text-white">
                      Comprehensive English Language Program (CEFR Pre-A1 to B2)
                    </strong>
                    , mastering all <strong>{COURSE.length} progressive levels</strong>,{" "}
                    <strong>{stats.total} structured lessons</strong>, and{" "}
                    <strong>{totalWordsCount} core vocabulary items</strong> with passing examination scores.
                  </p>

                  {/* 3-Column Credential Metadata */}
                  <div className="mt-2 grid w-full max-w-lg grid-cols-3 gap-2 rounded border border-[#C8A24A]/30 bg-white/70 px-4 py-2.5 text-center dark:bg-white/5">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        Proficiency
                      </div>
                      <div className="text-xs font-bold text-[#0B1F3B] dark:text-white sm:text-sm">
                        CEFR B2
                      </div>
                    </div>
                    <div className="border-x border-[#C8A24A]/25">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        Date Issued
                      </div>
                      <div className="text-xs font-bold text-[#0B1F3B] dark:text-white tabular-nums sm:text-sm">
                        {new Date().toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        Credential ID
                      </div>
                      <div className="font-mono text-xs font-bold text-[#9A7420] dark:text-[#E5C77B] sm:text-sm">
                        LET-{new Date().getFullYear()}-B2
                      </div>
                    </div>
                  </div>

                  {/* Signature Row + Official Gold Foil Seal */}
                  <div className="mt-4 grid w-full max-w-xl grid-cols-3 items-center gap-2 pt-2">
                    <div className="text-center">
                      <div className="font-cursive text-xl font-bold text-[#0B1F3B] dark:text-[#E5C77B]">
                        Teacher Leo
                      </div>
                      <div className="mx-auto my-1 h-px w-28 bg-[#C8A24A]/50" />
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        Academic Director
                      </div>
                    </div>

                    {/* Gold Foil Official Seal SVG */}
                    <div className="flex justify-center">
                      <svg viewBox="0 0 88 88" className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true">
                        <defs>
                          <linearGradient id="goldSeal" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#F5D78E" />
                            <stop offset="50%" stopColor="#C8A24A" />
                            <stop offset="100%" stopColor="#8F6B1E" />
                          </linearGradient>
                        </defs>
                        <circle cx="44" cy="44" r="38" fill="url(#goldSeal)" />
                        <circle cx="44" cy="44" r="32" fill="none" stroke="#FCFBF7" strokeWidth="1.5" strokeDasharray="3 2" />
                        <circle cx="44" cy="44" r="26" fill="#0B1F3B" />
                        <text x="44" y="41" textAnchor="middle" fill="#F5D78E" fontSize="11" fontWeight="800" letterSpacing="1.2">
                          CEFR
                        </text>
                        <text x="44" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
                          B2
                        </text>
                      </svg>
                    </div>

                    <div className="text-center">
                      <div className="font-serif text-sm font-bold tracking-wide text-[#0B1F3B] dark:text-white">
                        english.tede.la
                      </div>
                      <div className="mx-auto my-1 h-px w-28 bg-[#C8A24A]/50" />
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                        Verified Platform
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="no-print mt-3 flex flex-wrap justify-center gap-2">
                    {allCompleted ? (
                      <button
                        className="btn btn-primary text-xs"
                        onClick={() => window.print()}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print / Save as PDF
                      </button>
                    ) : (
                      <button
                        className="btn text-xs"
                        onClick={() => setPreviewCert(false)}
                      >
                        ປິດໂໝດຕົວຢ່າງ
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 shrink-0 text-[var(--muted)]" />
                <div className="text-xs text-[var(--muted)]">
                  <strong className="text-[var(--fg)]">ໃບປະກາດ (ຍັງບໍ່ທັນໄດ້ຮັບ)</strong> — ຕ້ອງຜ່ານທຸກບົດ ({stats.done}/{stats.total}) ແລະ ສອບຜ່ານຄົບ {COURSE.length} ລະດັບ ({stats.examsPassed}/{COURSE.length})
                </div>
              </div>
              <button className="btn text-xs" onClick={() => setPreviewCert(true)}>
                <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                ເບິ່ງຕົວຢ່າງໃບປະກາດ
              </button>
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

      {/* 5-Tile Quick-Skill Dock (Frameless crisp icons + Lao/EN labels) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <button
          className="card group flex cursor-pointer flex-col items-center gap-1.5 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md active:scale-95"
          onClick={() => goTo("cards")}
        >
          <BookOpen className="h-6 w-6 text-blue-600 transition-transform group-hover:scale-110 dark:text-blue-400" />
          <span className="text-xs font-bold text-[var(--fg)]">ຄຳສັບ</span>
          <span className="text-[10px] font-medium text-[var(--muted)]">Vocabulary</span>
        </button>
        <button
          className="card group flex cursor-pointer flex-col items-center gap-1.5 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md active:scale-95"
          onClick={() => goTo("dict")}
        >
          <Headphones className="h-6 w-6 text-indigo-600 transition-transform group-hover:scale-110 dark:text-indigo-400" />
          <span className="text-xs font-bold text-[var(--fg)]">ຟັງ</span>
          <span className="text-[10px] font-medium text-[var(--muted)]">Listening</span>
        </button>
        <button
          className="card group flex cursor-pointer flex-col items-center gap-1.5 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md active:scale-95"
          onClick={() => goTo("dialogue")}
        >
          <MessageCircle className="h-6 w-6 text-emerald-600 transition-transform group-hover:scale-110 dark:text-emerald-400" />
          <span className="text-xs font-bold text-[var(--fg)]">ເວົ້າ & ສົນທະນາ</span>
          <span className="text-[10px] font-medium text-[var(--muted)]">Speaking</span>
        </button>
        <button
          className="card group flex cursor-pointer flex-col items-center gap-1.5 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md active:scale-95"
          onClick={() => goTo("grammar")}
        >
          <Pencil className="h-6 w-6 text-amber-500 transition-transform group-hover:scale-110 dark:text-amber-400" />
          <span className="text-xs font-bold text-[var(--fg)]">ໄວຍາກອນ</span>
          <span className="text-[10px] font-medium text-[var(--muted)]">Grammar</span>
        </button>
        <button
          className="card group col-span-2 flex cursor-pointer flex-col items-center gap-1.5 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md active:scale-95 sm:col-span-1"
          onClick={() => goTo("quiz")}
        >
          <Trophy className="h-6 w-6 text-violet-600 transition-transform group-hover:scale-110 dark:text-violet-400" />
          <span className="text-xs font-bold text-[var(--fg)]">ທົດສອບ</span>
          <span className="text-[10px] font-medium text-[var(--muted)]">Quiz</span>
        </button>
      </div>
    </div>
  );
}
