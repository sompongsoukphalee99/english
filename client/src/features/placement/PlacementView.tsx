import { useState } from "react";
import { ArrowRight, Compass, RotateCcw, Unlock } from "lucide-react";
import { COURSE, PLACEMENT_QUESTIONS } from "../../data";
import { useApp } from "../../hooks/useAppContext";

function evaluateLevel(score: number) {
  if (score <= 4) {
    return {
      cefr: "Pre-A1 (ເລີ່ມຕົ້ນໃໝ່)",
      desc: "ແນະນຳໃຫ້ເລີ່ມຈາກ ລະດັບ 1–2 (ຕົວອັກສອນ, ສຽງ, ຕົວເລກ) ເພື່ອປູພື້ນຖານໃຫ້ແໜ້ນ.",
      targetView: "course" as const,
      unlockUpToLevel: 1,
    };
  }
  if (score <= 9) {
    return {
      cefr: "A1 (ພື້ນຖານ)",
      desc: "ເຈົ້າມີພື້ນຖານດີແລ້ວ! ແນະນຳໃຫ້ເລີ່ມຝຶກ ລະດັບ 4–6 (ຄຳສັບ, ປະໂຫຍກ, ບົດອ່ານ).",
      targetView: "course" as const,
      unlockUpToLevel: 4,
    };
  }
  if (score <= 12) {
    return {
      cefr: "A2 (ລະດັບກາງຕອນຕົ້ນ)",
      desc: "ເກັ່ງຫຼາຍ! ແນະນຳໃຫ້ເລີ່ມ ລະດັບ 8 (ບົດສົນທະນາ Roleplay, ກິລິຍາ 3 ຊ່ອງ & ໄວຍາກອນ A2).",
      targetView: "course" as const,
      unlockUpToLevel: 8,
    };
  }
  return {
    cefr: "B1 (ໃຊ້ງານໄດ້ຈິງ)",
    desc: "ຍອດຢ້ຽມ! ແນະນຳໃຫ້ຝຶກ ລະດັບ 9–10 (ພາສາອັງກິດການເຮັດວຽກ, B2 & AI Tutor).",
    targetView: "course" as const,
    unlockUpToLevel: 9,
  };
}

export function PlacementView() {
  const { setView, record, updateProgress } = useApp();
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const q = PLACEMENT_QUESTIONS[idx];

  function pick(opt: string) {
    if (selected || done || !q) return;
    setSelected(opt);
    const ok = opt === q.answer;
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);

    setTimeout(() => {
      if (idx + 1 >= PLACEMENT_QUESTIONS.length) {
        setDone(true);
        const res = evaluateLevel(nextScore);
        record("placement", nextScore, `ວັດລະດັບ CEFR ໄດ້ ${nextScore}/15 (${res.cefr})`, 3);
      } else {
        setIdx((i) => i + 1);
        setSelected(null);
      }
    }, 550);
  }

  function restart() {
    setIdx(0);
    setScore(0);
    setSelected(null);
    setDone(false);
  }

  const evaluation = evaluateLevel(score);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="card flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-[var(--accent)]" />
          <div>
            <h2 className="text-base font-bold">ແບບທົດສອບວັດລະດັບ (CEFR Placement Test)</h2>
            <p className="text-xs text-[var(--muted)]">
              15 ຂໍ້ (A1 → B1) ເພື່ອຊ່ວຍແນະນຳວ່າເຈົ້າຄວນເລີ່ມຮຽນຈາກລະດັບໃດ
            </p>
          </div>
        </div>
        {!done && (
          <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
            {idx + 1} / {PLACEMENT_QUESTIONS.length}
          </span>
        )}
      </div>

      {done ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          <div className="rounded-full bg-[var(--accent-soft)] px-4 py-1 text-sm font-bold text-[var(--accent)]">
            {evaluation.cefr}
          </div>
          <div className="text-3xl font-bold tabular-nums">
            {score} / {PLACEMENT_QUESTIONS.length}
          </div>
          <p className="max-w-md text-sm text-[var(--muted)]">{evaluation.desc}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {evaluation.unlockUpToLevel > 1 && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  const targetIdx = evaluation.unlockUpToLevel - 1;
                  updateProgress((draft) => {
                    const now = Date.now();
                    for (let li = 0; li < targetIdx && li < COURSE.length; li++) {
                      for (const u of COURSE[li].units) {
                        if (!draft.done[u.id]) draft.done[u.id] = now;
                      }
                      draft.exam[String(li)] = Math.max(draft.exam[String(li)] ?? 0, 8);
                    }
                    draft.log.unshift({
                      t: now,
                      s: `ປົດລັອກຫຼັກສູດເຖິງລະດັບ ${evaluation.unlockUpToLevel} ຈາກຜົນວັດລະດັບ ${evaluation.cefr}`,
                      big: 1,
                    });
                  });
                  setView("course");
                }}
              >
                <Unlock className="h-4 w-4" />
                ປົດລັອກຫຼັກສູດເຖິງລະດັບ {evaluation.unlockUpToLevel}
              </button>
            )}
            <button
              className={`btn ${evaluation.unlockUpToLevel === 1 ? "btn-primary" : ""}`}
              onClick={() => setView(evaluation.targetView)}
            >
              ໄປໜ້າຫຼັກສູດ
              <ArrowRight className="h-4 w-4" />
            </button>
            <button className="btn" onClick={restart}>
              <RotateCcw className="h-4 w-4" />
              ສອບໃໝ່
            </button>
          </div>
        </div>
      ) : q ? (
        <>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--accent-soft)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${((idx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="card flex flex-col items-center gap-2 p-6 text-center">
            <span className="rounded-full bg-[var(--bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--muted)]">
              ລະດັບ {q.level}
            </span>
            <div className="font-print text-xl font-bold text-[var(--accent)] sm:text-2xl">
              {q.q}
            </div>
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
                  className={`card cursor-pointer p-4 text-left font-print text-base transition-all hover:border-[var(--accent)] ${extra}`}
                  onClick={() => pick(opt)}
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
