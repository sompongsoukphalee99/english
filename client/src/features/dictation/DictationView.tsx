import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Gauge, Volume2, XCircle } from "lucide-react";
import { STORIES, VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { normalizeEnglish, shuffled } from "../../lib/utils";

export function DictationView() {
  const { speak, record } = useApp();
  const [src, setSrc] = useState<"phrase" | "story">("phrase");
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [done, setDone] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [wordAccSum, setWordAccSum] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; pct: number; answer: string } | null>(null);

  const list = useMemo(() => {
    if (src === "phrase") return shuffled(VOCAB.phrase?.items ?? []);
    return shuffled(STORIES.flatMap((st) => st.s.map(([en, lo]) => ({ en, lo }))));
  }, [src]);

  const item = list[idx % Math.max(1, list.length)];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    if (feedback) {
      setIdx((i) => (i + 1) % list.length);
      setInput("");
      setFeedback(null);
      return;
    }

    const wantWords = normalizeEnglish(item.en).split(" ").filter(Boolean);
    const gotWords = normalizeEnglish(input).split(" ").filter(Boolean);
    let matches = 0;
    wantWords.forEach((w, i) => {
      if (gotWords[i] === w) matches++;
    });
    const pct = wantWords.length ? Math.round((matches / wantWords.length) * 100) : 0;
    const isPerfect = normalizeEnglish(input) === normalizeEnglish(item.en);

    const nextDone = done + 1;
    const nextOk = okCount + (isPerfect ? 1 : 0);
    setDone(nextDone);
    setOkCount(nextOk);
    setWordAccSum((s) => s + pct);
    setFeedback({ ok: isPerfect, pct, answer: item.en });

    if (isPerfect) {
      record(`dict_${src}`, nextOk, `ຂຽນຕາມຄຳບອກຜ່ານ: ${item.en}`, 1);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-1.5">
        <button
          className="chip"
          aria-pressed={src === "phrase"}
          onClick={() => {
            setSrc("phrase");
            setIdx(0);
            setFeedback(null);
          }}
        >
          ປະໂຫຍກສົນທະນາ
        </button>
        <button
          className="chip"
          aria-pressed={src === "story"}
          onClick={() => {
            setSrc("story");
            setIdx(0);
            setFeedback(null);
          }}
        >
          ປະໂຫຍກຈາກບົດອ່ານ
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{done}</div>
          <div className="text-xs text-[var(--muted)]">ເຮັດແລ້ວ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--ok)] tabular-nums">{okCount}</div>
          <div className="text-xs text-[var(--muted)]">ຖືກໝົດປະໂຫຍກ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {done ? Math.round(wordAccSum / done) : 0}%
          </div>
          <div className="text-xs text-[var(--muted)]">ຖືກລະດັບຄຳ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {idx + 1} / {list.length}
          </div>
          <div className="text-xs text-[var(--muted)]">ຂໍ້ທີ</div>
        </div>
      </div>

      {item && (
        <div className="card flex flex-col items-center gap-2 p-6 text-center">
          <div className="text-xs uppercase tracking-widest text-[var(--muted)]">
            ຟັງແລ້ວພິມທັງປະໂຫຍກ
          </div>
          <div className="text-lg font-medium">{item.lo}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => speak(item.en)}>
              <Volume2 className="h-4 w-4" />
              ຟັງປົກກະຕິ
            </button>
            <button className="btn" onClick={() => speak(item.en, 0.65)}>
              <Gauge className="h-4 w-4" />
              ຟັງຊ້າໆ
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          className="input-field min-w-[220px] flex-1"
          placeholder="ພິມປະໂຫຍກພາສາອັງກິດທີ່ໄດ້ຍິນ..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="btn btn-primary">
          {feedback ? (
            <>
              ຂໍ້ຕໍ່ໄປ <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            "ສົ່ງຄຳຕອບ"
          )}
        </button>
      </form>

      {feedback && (
        <div className="card flex items-start gap-3 p-4">
          {feedback.ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-[var(--bad)]" />
          )}
          <div>
            <div className={`text-sm font-bold ${feedback.ok ? "text-[var(--ok)]" : "text-[var(--bad)]"}`}>
              {feedback.ok ? "ຖືກໝົດປະໂຫຍກ!" : `ຖືກລະດັບຄຳ ${feedback.pct}%`}
            </div>
            <div className="font-print text-base text-[var(--accent)]">{feedback.answer}</div>
          </div>
        </div>
      )}
    </div>
  );
}
