import { useMemo, useState } from "react";
import { CheckCircle2, Lightbulb, RotateCcw, Trash2, Undo2, Volume2, XCircle } from "lucide-react";
import { BUILDER } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { shuffled } from "../../lib/utils";

export function BuildView() {
  const { speak, record } = useApp();
  const [tab, setTab] = useState<"learn" | "play">("learn");
  const [openStep, setOpenStep] = useState(0);
  const [lvIdx, setLvIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; answer: string; why: string } | null>(null);

  const level = BUILDER.BLEVELS[lvIdx] ?? BUILDER.BLEVELS[0];
  const q = level.items[qIdx % level.items.length];

  const tiles = useMemo(() => {
    const words = q.en.split(" ");
    return shuffled(words.map((w, i) => ({ id: i, word: w })));
  }, [q]);

  const builtSentence = picked.map((tileIdx) => tiles[tileIdx]?.word ?? "").join(" ");

  function checkAnswer() {
    if (feedback) {
      setQIdx((i) => (i + 1) % level.items.length);
      setPicked([]);
      setFeedback(null);
      return;
    }
    const ok = builtSentence === q.en;
    const nextDone = done + 1;
    const nextOk = okCount + (ok ? 1 : 0);
    setDone(nextDone);
    setOkCount(nextOk);
    setStreak(ok ? streak + 1 : 0);
    setFeedback({ ok, answer: q.en, why: q.w });
    speak(q.en);
    if (ok) {
      record(`build_${level.id}`, nextOk, `ສ້າງປະໂຫຍກ: ${q.en}`, 1);
    }
  }

  function giveHint() {
    const expected = q.en.split(" ");
    const nextWord = expected[picked.length];
    if (!nextWord) return;
    const tileIdx = tiles.findIndex((t, i) => t.word === nextWord && !picked.includes(i));
    if (tileIdx >= 0) setPicked((p) => [...p, tileIdx]);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex gap-2">
        <button className="chip" aria-pressed={tab === "learn"} onClick={() => setTab("learn")}>
          ບົດຮຽນພື້ນຖານ 7 ບົດ
        </button>
        <button className="chip" aria-pressed={tab === "play"} onClick={() => setTab("play")}>
          ຝຶກລຽງປະໂຫຍກ
        </button>
      </div>

      {tab === "learn" ? (
        <div className="flex flex-col gap-2.5">
          {BUILDER.BSTEPS.map((step, i) => {
            const isOpen = openStep === i;
            return (
              <div
                key={step.t}
                className={`card p-4 ${isOpen ? "border-l-4 border-l-[var(--accent)]" : ""}`}
              >
                <button
                  className="flex w-full cursor-pointer items-center gap-3 text-left"
                  onClick={() => setOpenStep(isOpen ? -1 : i)}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">{step.t}</div>
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-3 flex flex-col gap-2.5 border-t border-[var(--edge)] pt-3 text-sm">
                    <p
                      className="m-0 text-xs leading-relaxed text-[var(--fg)] sm:text-sm"
                      dangerouslySetInnerHTML={{ __html: step.n }}
                    />
                    {step.g && (
                      <div className="divide-y divide-[var(--edge)] rounded-xl bg-[var(--bg)] px-3">
                        {step.g.map(([term, desc]) => (
                          <div key={term} className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-[120px_1fr]">
                            <strong className="text-xs text-[var(--accent)]">{term}</strong>
                            <span
                              className="text-xs text-[var(--fg)]"
                              dangerouslySetInnerHTML={{ __html: desc }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    {step.mn && (
                      <div className="rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--accent)]">
                        {step.mn}
                      </div>
                    )}
                    <div className="flex flex-col gap-1.5">
                      {step.e.map(([en, lo]) => (
                        <button
                          key={en}
                          className="flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--bg)] px-3 py-2 text-left hover:bg-[var(--accent-soft)]"
                          onClick={() => speak(en)}
                        >
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                          <span className="font-print font-semibold text-[var(--accent)]">{en}</span>
                          <span className="text-xs text-[var(--muted)]">{lo}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap gap-1.5">
            {BUILDER.BLEVELS.map((lv, i) => (
              <button
                key={lv.id}
                className="chip"
                aria-pressed={lvIdx === i}
                onClick={() => {
                  setLvIdx(i);
                  setQIdx(0);
                  setPicked([]);
                  setFeedback(null);
                }}
              >
                {lv.t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="card p-3">
              <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{done}</div>
              <div className="text-xs text-[var(--muted)]">ເຮັດແລ້ວ</div>
            </div>
            <div className="card p-3">
              <div className="text-xl font-bold text-[var(--ok)] tabular-nums">{okCount}</div>
              <div className="text-xs text-[var(--muted)]">ຖືກ</div>
            </div>
            <div className="card p-3">
              <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{streak}</div>
              <div className="text-xs text-[var(--muted)]">ຖືກຕິດກັນ</div>
            </div>
            <div className="card p-3">
              <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
                {done ? Math.round((okCount / done) * 100) : 100}%
              </div>
              <div className="text-xs text-[var(--muted)]">ຄວາມຖືກຕ້ອງ</div>
            </div>
          </div>

          <div className="card flex flex-col items-center gap-1 p-5 text-center">
            <div className="text-xs uppercase tracking-widest text-[var(--muted)]">
              ລຽງຄຳໃຫ້ເປັນປະໂຫຍກພາສາອັງກິດ
            </div>
            <div className="text-xl font-bold">{q.lo}</div>
          </div>

          {/* Slot */}
          <div className="card flex min-h-[72px] flex-wrap items-center gap-2 border-2 border-dashed border-[var(--accent)] p-3.5">
            {picked.length === 0 ? (
              <span className="text-xs text-[var(--muted)]">ກົດຄຳດ້ານລຸ່ມເພື່ອລຽງປະໂຫຍກ...</span>
            ) : (
              picked.map((tileIdx, pos) => (
                <button
                  key={`${tileIdx}-${pos}`}
                  className="btn font-print text-base"
                  onClick={() => setPicked((p) => p.filter((_, i) => i !== pos))}
                >
                  {tiles[tileIdx]?.word}
                </button>
              ))
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2">
            {tiles.map((t, i) => {
              const used = picked.includes(i);
              return (
                <button
                  key={t.id}
                  disabled={used}
                  className="btn font-print text-base"
                  onClick={() => setPicked((p) => [...p, i])}
                >
                  {t.word}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={checkAnswer}>
              {feedback ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  ຂໍ້ຕໍ່ໄປ
                </>
              ) : (
                "ກວດຄຳຕອບ"
              )}
            </button>
            <button className="btn" onClick={() => setPicked((p) => p.slice(0, -1))} disabled={!picked.length}>
              <Undo2 className="h-4 w-4" />
              ຖອຍ
            </button>
            <button className="btn" onClick={() => setPicked([])} disabled={!picked.length}>
              <Trash2 className="h-4 w-4" />
              ລ້າງ
            </button>
            <button className="btn" onClick={giveHint}>
              <Lightbulb className="h-4 w-4" />
              ໃບ້
            </button>
          </div>

          {feedback && (
            <div className="card flex items-start gap-3 p-4">
              {feedback.ok ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-[var(--bad)]" />
              )}
              <div>
                <div className={`text-sm font-bold ${feedback.ok ? "text-[var(--ok)]" : "text-[var(--bad)]"}`}>
                  {feedback.ok ? "ຖືກຕ້ອງ!" : "ຍັງບໍ່ຖືກ"}
                </div>
                <div className="font-print text-base text-[var(--accent)]">{feedback.answer}</div>
                <div className="mt-1 text-xs text-[var(--muted)]">{feedback.why}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
