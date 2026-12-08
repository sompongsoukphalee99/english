import { useMemo, useState } from "react";
import { CheckCircle2, RefreshCw, Volume2 } from "lucide-react";
import { getAllVocabWords } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { BOX_LABELS, getDueSrsWords, shuffled } from "../../lib/utils";

export function ReviewView() {
  const { progress, speak, srsHit, bumpDay } = useApp();
  const allWords = useMemo(() => getAllVocabWords(), []);
  const wordMap = useMemo(() => new Map(allWords.map((w) => [w.en, w])), [allWords]);

  const dueKeys = getDueSrsWords(progress);
  const [selected, setSelected] = useState<string | null>(null);
  const [sessionDone, setSessionDone] = useState(0);

  const currentWord = dueKeys.length > 0 ? wordMap.get(dueKeys[0]) ?? null : null;

  const options = useMemo(() => {
    if (!currentWord) return [];
    const distractors = shuffled(allWords.filter((w) => w.lo !== currentWord.lo))
      .slice(0, 3)
      .map((w) => w.lo);
    return shuffled([currentWord.lo, ...distractors]);
  }, [currentWord, allWords]);

  const frequentMistakes = useMemo(() => {
    return Object.entries(progress.srs)
      .filter(([, e]) => e.wrong > 0)
      .sort((a, b) => b[1].wrong - a[1].wrong)
      .slice(0, 15);
  }, [progress.srs]);

  function handleAnswer(opt: string) {
    if (!currentWord || selected) return;
    setSelected(opt);
    const ok = opt === currentWord.lo;
    speak(currentWord.en);
    setTimeout(() => {
      srsHit(currentWord.en, ok);
      bumpDay(1);
      setSessionDone((n) => n + 1);
      setSelected(null);
    }, 650);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <div className="text-2xl font-bold text-[var(--accent)] tabular-nums">
            {dueKeys.length} ຄຳ
          </div>
          <div className="text-xs text-[var(--muted)]">
            ຄຳສັບທີ່ເຖິງເວລາທວນຄືນຕາມລະບົບ SRS · ທວນແລ້ວຮອບນີ້ {sessionDone} ຄຳ
          </div>
        </div>
        <RefreshCw className="h-6 w-6 text-[var(--accent)]" />
      </div>

      {currentWord ? (
        <>
          <div className="card flex items-center gap-3 p-4">
            <button
              className="btn"
              onClick={() => speak(currentWord.en)}
              aria-label="ຟັງສຽງ"
            >
              <Volume2 className="h-4 w-4 text-[var(--accent)]" />
            </button>
            <div className="min-w-0 flex-1 text-center">
              <div className="font-print text-2xl font-bold text-[var(--accent)]">
                {currentWord.en}
              </div>
              <div className="text-xs text-[var(--muted)]">
                ກ່ອງ {progress.srs[currentWord.en]?.box ?? 1} ·{" "}
                {BOX_LABELS[progress.srs[currentWord.en]?.box ?? 1] || ""}
              </div>
            </div>
            <span className="text-xs text-[var(--muted)] tabular-nums">
              ເຫຼືອ {dueKeys.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {options.map((opt) => {
              let extra = "";
              if (selected) {
                if (opt === currentWord.lo) extra = "border-[var(--ok)] text-[var(--ok)] font-semibold";
                else if (opt === selected) extra = "border-[var(--bad)] text-[var(--bad)]";
              }
              return (
                <button
                  key={opt}
                  className={`card cursor-pointer p-4 text-left text-sm transition-all hover:border-[var(--accent)] ${extra}`}
                  onClick={() => handleAnswer(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="card flex flex-col items-center gap-2 p-8 text-center">
          <CheckCircle2 className="h-10 w-10 text-[var(--ok)]" />
          <div className="font-semibold">ຍັງບໍ່ມີຄຳທີ່ຕ້ອງທວນຄືນຕອນນີ້</div>
          <p className="text-xs text-[var(--muted)]">
            ໄປຮຽນໃນໂໝດ ຖາມ-ຕອບ, ພິມສະກົດ ຫຼື ຝຶກເວົ້າ ແລ້ວລະບົບຈະຈັດຕາຕະລາງທວນຄືນໃຫ້ອັດຕະໂນມັດ.
          </p>
        </div>
      )}

      <div className="card flex flex-col gap-2 p-4">
        <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--muted)]">
          ຄຳທີ່ຍັງຕອບຜິດເລື້ອຍ
        </h3>
        {frequentMistakes.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">ຍັງບໍ່ມີຄຳທີ່ຜິດ</p>
        ) : (
          <div className="divide-y divide-[var(--edge)]">
            {frequentMistakes.map(([word, entry]) => {
              const info = wordMap.get(word);
              return (
                <div key={word} className="flex items-center gap-3 py-2 text-sm">
                  <button className="btn p-1.5" onClick={() => speak(word)} aria-label="ຟັງສຽງ">
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <span className="font-print font-semibold">{word}</span>
                    {info && <span className="ml-2 text-xs text-[var(--muted)]">{info.lo}</span>}
                  </div>
                  <span className="text-xs text-[var(--bad)] tabular-nums">
                    ຜິດ {entry.wrong} ຄັ້ງ
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
