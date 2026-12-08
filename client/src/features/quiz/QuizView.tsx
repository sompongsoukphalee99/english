import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Flame, Heart, RotateCcw, Volume2, XCircle } from "lucide-react";
import { CategoryBar } from "../../components/CategoryBar";
import { getAllVocabWords, VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { shuffled } from "../../lib/utils";

const MAX_HEARTS = 3;

export function QuizView() {
  const { cat, speak, srsHit, record, playCorrect, playWrong, awardXp, celebrate } = useApp();
  const allWords = useMemo(() => getAllVocabWords(), []);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongShake, setWrongShake] = useState(false);
  const [done, setDone] = useState(false);

  const list = useMemo(() => shuffled(VOCAB[cat]?.items ?? []).slice(0, 10), [cat, seed]);

  useEffect(() => {
    setIdx(0);
    setScore(0);
    setHearts(MAX_HEARTS);
    setCombo(0);
    setBestCombo(0);
    setSelected(null);
    setDone(false);
  }, [cat, seed]);

  const item = list[idx];

  const options = useMemo(() => {
    if (!item) return [];
    const distractors = shuffled(allWords.filter((w) => w.lo !== item.lo))
      .slice(0, 3)
      .map((w) => w.lo);
    return shuffled([item.lo, ...distractors]);
  }, [item, allWords]);

  function pick(opt: string) {
    if (!item || selected || done) return;
    setSelected(opt);
    const ok = opt === item.lo;
    const nextScore = score + (ok ? 1 : 0);
    const nextCombo = ok ? combo + 1 : 0;
    const nextHearts = ok ? hearts : Math.max(0, hearts - 1);

    setScore(nextScore);
    setCombo(nextCombo);
    setBestCombo((b) => Math.max(b, nextCombo));
    setHearts(nextHearts);
    srsHit(item.en, ok);

    if (ok) {
      playCorrect(nextCombo);
      const gain = 10 + Math.min(nextCombo - 1, 5) * 5;
      awardXp(gain, nextCombo >= 2 ? `${nextCombo}x Combo!` : undefined, nextCombo >= 2 ? "combo" : "xp");
    } else {
      playWrong();
      setWrongShake(true);
      setTimeout(() => setWrongShake(false), 320);
    }
    speak(item.en);

    setTimeout(() => {
      if (nextHearts === 0 || idx + 1 >= list.length) {
        setDone(true);
        record(
          `quiz_${cat}`,
          nextScore,
          `ຖາມ-ຕອບ ${VOCAB[cat]?.label ?? cat} ໄດ້ ${nextScore}/${list.length}`,
          2
        );
        if (nextScore >= 8) {
          celebrate();
          awardXp(50, "ຜ່ານເກນ 8/10!", "win");
        }
      } else {
        setIdx((i) => i + 1);
        setSelected(null);
      }
    }, 620);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <CategoryBar />

      {/* Game HUD: Hearts + Progress + Combo */}
      <div className="card flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <div className="flex items-center gap-1" title="ຫົວໃຈທີ່ເຫຼືອ">
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <Heart
              key={i}
              className={`h-4 w-4 transition-transform ${
                i < hearts
                  ? "fill-[var(--bad)] text-[var(--bad)] scale-100"
                  : "text-[var(--edge-strong)] scale-90"
              }`}
            />
          ))}
        </div>

        <div className="mx-2 h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${Math.round(((idx + (done ? 1 : 0)) / Math.max(1, list.length)) * 100)}%` }}
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          {combo >= 2 && (
            <span className="animate-pop inline-flex items-center gap-1 rounded-md bg-[var(--mid-soft)] px-2 py-0.5 text-[var(--mid)]">
              <Flame className="h-3.5 w-3.5" />
              {combo}x
            </span>
          )}
          <span className="text-[var(--muted)]">
            {Math.min(idx + 1, list.length)}/{list.length}
          </span>
        </div>
      </div>

      {done ? (
        <div className="card animate-pop flex flex-col items-center gap-3 p-6 text-center">
          {hearts === 0 ? (
            <XCircle className="h-11 w-11 text-[var(--bad)]" />
          ) : (
            <CheckCircle2 className="h-11 w-11 text-[var(--ok)]" />
          )}
          <div className="text-2xl font-bold tabular-nums">
            {score} / {list.length}
          </div>
          <p className="text-xs text-[var(--muted)]">
            {hearts === 0
              ? "ຫົວໃຈໝົດແລ້ວ! ລອງຫຼິ້ນໃໝ່ອີກຮອບ"
              : score >= 8
              ? `ເກັ່ງຫຼາຍ! ຜ່ານເກນ 8/10 ແລ້ວ · Combo ສູງສຸດ ${bestCombo}x`
              : `Combo ສູງສຸດ ${bestCombo}x · ລອງຝຶກອີກຮອບເພື່ອໃຫ້ໄດ້ 8/10 ຂຶ້ນໄປ`}
          </p>
          <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
            <RotateCcw className="h-4 w-4" />
            ຫຼິ້ນຊຸດໃໝ່
          </button>
        </div>
      ) : item ? (
        <>
          <div className={`card flex items-center gap-3 p-5 ${wrongShake ? "animate-shake" : ""}`}>
            <button className="btn" onClick={() => speak(item.en)} aria-label="ຟັງສຽງ">
              <Volume2 className="h-4 w-4 text-[var(--accent)]" />
            </button>
            <div className="min-w-0 flex-1 text-center">
              <div className="font-print text-2xl font-bold text-[var(--accent)] sm:text-3xl">
                {item.en}
              </div>
              <div className="text-xs text-[var(--muted)]">ເລືອກຄຳແປທີ່ຖືກຕ້ອງ</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {options.map((opt) => {
              let extra = "";
              if (selected) {
                if (opt === item.lo)
                  extra = "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)] font-semibold";
                else if (opt === selected)
                  extra = "border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]";
              }
              return (
                <button
                  key={opt}
                  className={`card cursor-pointer p-4 text-left text-sm transition-all active:scale-[0.98] hover:border-[var(--accent)] ${extra}`}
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
