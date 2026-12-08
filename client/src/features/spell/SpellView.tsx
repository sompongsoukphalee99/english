import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Volume2, XCircle } from "lucide-react";
import { CategoryBar } from "../../components/CategoryBar";
import { VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { normalizeEnglish, shuffled } from "../../lib/utils";

export function SpellView() {
  const { cat, speak, srsHit, record, playCorrect, playWrong, awardXp, celebrate } = useApp();
  const [limit, setLimit] = useState<number | "all">(10);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; answer: string } | null>(null);
  const [done, setDone] = useState(false);

  const list = useMemo(() => {
    const src = shuffled(VOCAB[cat]?.items ?? []);
    return limit === "all" ? src : src.slice(0, limit);
  }, [cat, limit, seed]);

  useEffect(() => {
    setIdx(0);
    setScore(0);
    setInput("");
    setFeedback(null);
    setDone(false);
  }, [cat, limit, seed]);

  const item = list[idx];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!item || done) return;
    if (feedback) {
      advance();
      return;
    }
    const ok = normalizeEnglish(input) === normalizeEnglish(item.en);
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);
    setFeedback({ ok, answer: item.en });
    srsHit(item.en, ok);
    if (ok) {
      playCorrect(nextScore);
      awardXp(15, "ສະກົດຖືກ!");
    } else {
      playWrong();
    }
    speak(item.en);

    if (ok) {
      setTimeout(() => advance(nextScore), 700);
    }
  }

  function advance(overrideScore?: number) {
    const finalScore = overrideScore ?? score;
    if (idx + 1 >= list.length) {
      setDone(true);
      record(
        `spell_${cat}`,
        finalScore,
        `ພິມສະກົດ ${VOCAB[cat]?.label ?? cat} ໄດ້ ${finalScore}/${list.length}`,
        2
      );
      if (finalScore >= Math.ceil(list.length * 0.8)) {
        celebrate();
        awardXp(45, "ຈົບຊຸດພິມສະກົດ!", "win");
      }
    } else {
      setIdx((i) => i + 1);
      setInput("");
      setFeedback(null);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <CategoryBar />

      <div className="flex flex-wrap gap-1.5">
        {([10, 20, "all"] as const).map((n) => (
          <button
            key={String(n)}
            className="chip"
            aria-pressed={limit === n}
            onClick={() => setLimit(n)}
          >
            {n === "all" ? `ທັງໝົດ (${VOCAB[cat]?.items.length ?? 0})` : `${n} ຄຳ`}
          </button>
        ))}
      </div>

      {done ? (
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          <CheckCircle2 className="h-10 w-10 text-[var(--ok)]" />
          <div className="text-2xl font-bold tabular-nums">
            {score} / {list.length}
          </div>
          <p className="text-xs text-[var(--muted)]">
            ຈົບຊຸດພິມສະກົດໝວດ {VOCAB[cat]?.label} ແລ້ວ
          </p>
          <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
            <RotateCcw className="h-4 w-4" />
            ຝຶກຊຸດໃໝ່
          </button>
        </div>
      ) : item ? (
        <>
          <div className="card flex items-center gap-3 p-4">
            <button className="btn" onClick={() => speak(item.en)} aria-label="ຟັງສຽງ">
              <Volume2 className="h-4 w-4 text-[var(--accent)]" />
            </button>
            <div className="min-w-0 flex-1 text-center">
              <div className="text-xl font-bold text-[var(--fg)]">{item.lo}</div>
              <div className="text-xs text-[var(--muted)]">
                ໃບ້: ຂຶ້ນຕົ້ນດ້ວຍ &ldquo;{item.en[0]}&rdquo; ({item.en.length} ຕົວ)
              </div>
            </div>
            <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
              {idx + 1} / {list.length}
            </span>
          </div>

          <form onSubmit={submit} className="flex flex-wrap gap-2">
            <input
              className="input-field min-w-[200px] flex-1"
              placeholder="ພິມຄຳພາສາອັງກິດ..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
            />
            <button type="submit" className="btn btn-primary">
              {feedback ? (
                <>
                  ຕໍ່ໄປ <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                "ສົ່ງຄຳຕອບ"
              )}
            </button>
          </form>

          {feedback && (
            <div className="card flex items-center gap-3 p-4">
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
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
