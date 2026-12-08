import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, Volume2, XCircle } from "lucide-react";
import { COURSE, getAllVocabWords, VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { shuffled } from "../../lib/utils";

interface ExamQuestion {
  prompt: string;
  speakText?: string;
  options: string[];
  answer: string;
  hint: string;
}

const PASS_SCORE = 8;

function buildExamQuestions(levelIndex: number): ExamQuestion[] {
  const all = getAllVocabWords();
  const catMap: Record<number, string[]> = {
    0: ["greet", "family"],
    1: ["number"],
    2: ["greet", "family", "color", "day", "food"],
    3: ["verb", "school", "body", "weather"],
    4: ["place", "animal", "cloth", "house", "job"],
    5: ["adj", "travel", "health", "shop", "tech"],
    6: ["phrase"],
    7: ["phrasal", "verb", "adj"],
    8: ["office", "finance", "comm", "phrasal"],
    9: ["idioms", "office", "comm", "phrasal"],
  };
  const cats = catMap[levelIndex] ?? Object.keys(VOCAB);
  const pool = cats.flatMap((c) => VOCAB[c]?.items ?? []);
  const picked = shuffled(pool.length >= 10 ? pool : all).slice(0, 10);

  return picked.map((item) => {
    const distractors = shuffled(all.filter((w) => w.lo !== item.lo))
      .slice(0, 3)
      .map((w) => w.lo);
    return {
      prompt: item.en,
      speakText: item.en,
      options: shuffled([item.lo, ...distractors]),
      answer: item.lo,
      hint: "ເລືອກຄວາມໝາຍທີ່ຖືກຕ້ອງ",
    };
  });
}

export function ExamView() {
  const { examLevel, setView, speak, updateProgress, record, playCorrect, playWrong, awardXp, celebrate } = useApp();
  const li = examLevel ?? 0;
  const level = COURSE[li] ?? COURSE[0];

  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => buildExamQuestions(li), [li, seed]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const q = questions[idx];

  function handleSelect(opt: string) {
    if (selected || done || !q) return;
    setSelected(opt);
    const isCorrect = opt === q.answer;
    const nextScore = score + (isCorrect ? 1 : 0);
    if (isCorrect) {
      setScore(nextScore);
      playCorrect(nextScore);
    } else {
      playWrong();
    }

    setTimeout(() => {
      if (idx + 1 >= questions.length) {
        setDone(true);
        const passed = nextScore >= PASS_SCORE;
        updateProgress((draft) => {
          draft.exam[String(li)] = Math.max(draft.exam[String(li)] ?? 0, nextScore);
        });
        record(
          `exam_${li}`,
          nextScore,
          `ສອບລະດັບ ${li + 1} ໄດ້ ${nextScore}/10 (${passed ? "ຜ່ານ" : "ຍັງບໍ່ຜ່ານ"})`,
          3
        );
        if (passed) {
          celebrate();
          awardXp(150, `ສອບຜ່ານລະດັບ ${li + 1}!`, "win");
        }
      } else {
        setIdx((i) => i + 1);
        setSelected(null);
      }
    }, 650);
  }

  function restart() {
    setSeed((s) => s + 1);
    setIdx(0);
    setScore(0);
    setSelected(null);
    setDone(false);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="card flex items-center justify-between gap-3 p-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            ຂໍ້ສອບທ້າຍລະດັບ
          </div>
          <h2 className="text-base font-bold">{level.title}</h2>
        </div>
        <button className="btn" onClick={() => setView("course")}>
          <ArrowLeft className="h-4 w-4" />
          ກັບຫຼັກສູດ
        </button>
      </div>

      {done ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          {score >= PASS_SCORE ? (
            <CheckCircle2 className="h-12 w-12 text-[var(--ok)]" />
          ) : (
            <XCircle className="h-12 w-12 text-[var(--bad)]" />
          )}
          <div className="text-2xl font-bold tabular-nums">
            {score} / {questions.length}
          </div>
          <p className="text-sm text-[var(--muted)]">
            {score >= PASS_SCORE
              ? li + 1 < COURSE.length
                ? `ຍິນດີດ້ວຍ! ເຈົ້າສອບຜ່ານລະດັບ ${li + 1} ແລະ ປົດລັອກ ລະດັບ ${li + 2} ແລ້ວ!`
                : "ຍິນດີດ້ວຍ! ເຈົ້າສອບຜ່ານລະດັບສຸດທ້າຍຂອງຫຼັກສູດແລ້ວ!"
              : `ຍັງບໍ່ຜ່ານ — ຕ້ອງໄດ້ ${PASS_SCORE}/10 ຂຶ້ນໄປ ຈຶ່ງຈະປົດລັອກລະດັບຕໍ່ໄປ`}
          </p>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={restart}>
              <RotateCcw className="h-4 w-4" />
              ສອບໃໝ່
            </button>
            <button className="btn" onClick={() => setView("course")}>
              ກັບໄປຫຼັກສູດ
            </button>
          </div>
        </div>
      ) : q ? (
        <>
          <div className="card flex items-center gap-3 p-4">
            {q.speakText && (
              <button className="btn" onClick={() => speak(q.speakText!)} aria-label="ຟັງສຽງ">
                <Volume2 className="h-4 w-4 text-[var(--accent)]" />
              </button>
            )}
            <div className="min-w-0 flex-1 text-center">
              <div className="font-print text-2xl font-bold text-[var(--accent)]">{q.prompt}</div>
              <div className="text-xs text-[var(--muted)]">{q.hint}</div>
            </div>
            <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
              {idx + 1} / {questions.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {q.options.map((opt) => {
              let extra = "";
              if (selected) {
                if (opt === q.answer) extra = "border-[var(--ok)] text-[var(--ok)] font-semibold";
                else if (opt === selected) extra = "border-[var(--bad)] text-[var(--bad)]";
              }
              return (
                <button
                  key={opt}
                  className={`card cursor-pointer p-4 text-left text-sm transition-all hover:border-[var(--accent)] ${extra}`}
                  onClick={() => handleSelect(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
