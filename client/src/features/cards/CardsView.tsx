import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { CategoryBar } from "../../components/CategoryBar";
import { VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";

export function CardsView() {
  const { cat, progress, speak, toggleKnown, bumpDay } = useApp();
  const items = VOCAB[cat]?.items ?? [];
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [cat]);

  const item = items[idx];
  const isKnown = item ? Boolean(progress.known[item.en]) : false;

  function step(delta: number) {
    if (!items.length) return;
    setIdx((i) => (i + delta + items.length) % items.length);
    setFlipped(false);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <CategoryBar />

      {item && (
        <>
          <div
            role="button"
            tabIndex={0}
            className="card flex min-h-[210px] cursor-pointer flex-col items-center justify-center gap-3 p-8 text-center transition-transform active:scale-[0.99]"
            onClick={() => {
              setFlipped((f) => !f);
              speak(item.en);
            }}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setFlipped((f) => !f);
                speak(item.en);
              }
            }}
          >
            <div className="font-print text-3xl font-bold text-[var(--accent)] sm:text-4xl">
              {item.en}
            </div>
            {flipped ? (
              <div className="text-xl font-medium text-[var(--fg)]">{item.lo}</div>
            ) : (
              <div className="text-xs text-[var(--muted)]">ກົດທີ່ບັດເພື່ອເປີດຄຳແປ</div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button className="btn" onClick={() => step(-1)}>
                <ChevronLeft className="h-4 w-4" />
                ກ່ອນ
              </button>
              <button className="btn" onClick={() => speak(item.en)} aria-label="ຟັງສຽງ">
                <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                ຟັງ
              </button>
              <button
                className={`btn ${isKnown ? "border-[var(--ok)] text-[var(--ok)]" : ""}`}
                onClick={() => {
                  toggleKnown(item.en);
                  bumpDay(1);
                }}
              >
                <Check className="h-4 w-4" />
                {isKnown ? "ຮູ້ແລ້ວ" : "ໝາຍວ່າຮູ້ແລ້ວ"}
              </button>
              <button className="btn btn-primary" onClick={() => step(1)}>
                ຕໍ່ໄປ
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
              {idx + 1} / {items.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
