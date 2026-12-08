import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, RotateCcw, Volume2 } from "lucide-react";
import { TYPING_DATA, VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { formatDateTime, formatTimeMs, shuffled } from "../../lib/utils";

export function TypeView() {
  const { progress, speak, updateProgress, record } = useApp();
  const [mode, setMode] = useState("home");
  const [sourceCat, setSourceCat] = useState("greet");
  const [showKb, setShowKb] = useState(true);
  const [seed, setSeed] = useState(0);

  const targetText = useMemo(() => {
    if (mode === "home") {
      return shuffled(TYPING_DATA.HOMEWORDS).slice(0, 14).join(" ");
    }
    if (mode === "sentence") {
      const phrases = VOCAB.phrase?.items ?? [];
      return shuffled(phrases)
        .slice(0, 4)
        .map((p) => p.en)
        .join(" ");
    }
    const items = VOCAB[sourceCat]?.items ?? VOCAB.greet.items;
    return shuffled(items)
      .slice(0, 14)
      .map((w) => w.en)
      .join(" ");
  }, [mode, sourceCat, seed]);

  const [pos, setPos] = useState(0);
  const [marks, setMarks] = useState<number[]>([]);
  const [typed, setTyped] = useState(0);
  const [errs, setErrs] = useState(0);
  const [startMs, setStartMs] = useState(0);
  const [endMs, setEndMs] = useState(0);
  const [nowMs, setNowMs] = useState(0);
  const [done, setDone] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const reset = useCallback(() => {
    setPos(0);
    setMarks([]);
    setTyped(0);
    setErrs(0);
    setStartMs(0);
    setEndMs(0);
    setNowMs(0);
    setDone(false);
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  useEffect(() => {
    reset();
  }, [targetText, reset]);

  useEffect(() => {
    if (!startMs || done) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [startMs, done]);

  const elapsedMs = startMs ? (done ? endMs - startMs : Math.max(0, nowMs - startMs)) : 0;
  const mins = elapsedMs / 60_000;
  const wpm = mins > 0.002 ? Math.round(pos / 5 / mins) : 0;
  const acc = typed ? Math.max(0, Math.round(((typed - errs) / typed) * 100)) : 100;
  const nextChar = targetText[pos]?.toLowerCase() ?? "";
  const fingerHint = nextChar ? TYPING_DATA.FINGER[nextChar] : "";

  function processChar(ch: string) {
    if (done) return;
    const now = Date.now();
    const s0 = startMs || now;
    if (!startMs) {
      setStartMs(s0);
      setNowMs(now);
    }
    const want = targetText[pos];
    const isErr = ch !== want;
    const nextTyped = typed + 1;
    const nextErrs = errs + (isErr ? 1 : 0);
    const nextMarks = [...marks];
    nextMarks[pos] = isErr ? 1 : 0;
    const nextPos = pos + 1;

    setTyped(nextTyped);
    setErrs(nextErrs);
    setMarks(nextMarks);
    setPos(nextPos);

    if (nextPos >= targetText.length) {
      const finish = Date.now();
      setDone(true);
      setEndMs(finish);
      const finalMins = Math.max(0.002, (finish - s0) / 60_000);
      const finalWpm = Math.round(nextPos / 5 / finalMins);
      const finalAcc = Math.max(0, Math.round(((nextTyped - nextErrs) / nextTyped) * 100));

      updateProgress((draft) => {
        draft.type.best = Math.max(draft.type.best, finalWpm);
        draft.type.bestAcc = Math.max(draft.type.bestAcc, finalAcc);
        draft.type.chars += nextPos;
        draft.type.runs.unshift({ t: finish, wpm: finalWpm, acc: finalAcc, m: mode });
        draft.type.runs = draft.type.runs.slice(0, 40);
        draft.best.type_wpm = Math.max(draft.best.type_wpm ?? 0, finalWpm);
        draft.best.type_acc = Math.max(draft.best.type_acc ?? 0, finalAcc);
      });
      record("type_wpm", finalWpm, `ຝຶກພິມ ${finalWpm} WPM · ຖືກ ${finalAcc}%`, 2);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (done) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      if (pos > 0) {
        const nextMarks = [...marks];
        nextMarks[pos - 1] = 0;
        setMarks(nextMarks);
        setPos(pos - 1);
      }
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (!val) return;
    for (const ch of val) processChar(ch);
    e.target.value = "";
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-1.5">
        {TYPING_DATA.TMODES.map((m) => (
          <button
            key={m.id}
            className="chip"
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            {m.t}
          </button>
        ))}
      </div>

      {mode === "words" && (
        <div className="pill-strip">
          {Object.entries(VOCAB).map(([k, v]) => (
            <button
              key={k}
              className="chip"
              aria-pressed={sourceCat === k}
              onClick={() => setSourceCat(k)}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{wpm}</div>
          <div className="text-xs text-[var(--muted)]">ຄຳຕໍ່ນາທີ (WPM)</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{acc}%</div>
          <div className="text-xs text-[var(--muted)]">ຄວາມຖືກຕ້ອງ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {formatTimeMs(elapsedMs)}
          </div>
          <div className="text-xs text-[var(--muted)]">ເວລາ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {pos} / {targetText.length}
          </div>
          <div className="text-xs text-[var(--muted)]">ຕົວອັກສອນ</div>
        </div>
      </div>

      <div
        className="card relative cursor-text p-5 font-print text-xl leading-relaxed sm:text-2xl"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <input
          ref={inputRef}
          className="pointer-events-none absolute h-px w-px opacity-0"
          aria-label="ບ່ອນພິມ"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />
        <div className="break-words">
          {targetText.split("").map((ch, i) => {
            const cls =
              i < pos
                ? marks[i]
                  ? "bg-[var(--bad-soft)] text-[var(--bad)] rounded"
                  : "text-[var(--ok)]"
                : i === pos
                ? "bg-[var(--accent)] text-[var(--paper)] rounded"
                : "text-[var(--muted)]";
            return (
              <span key={i} className={cls}>
                {ch}
              </span>
            );
          })}
        </div>
      </div>

      {fingerHint && !done && (
        <div className="text-center text-xs text-[var(--muted)]">
          ນິ້ວທີ່ແນະນຳ: <strong className="text-[var(--accent)]">{fingerHint}</strong>
        </div>
      )}

      {showKb && (
        <div className="hidden flex-col items-center gap-1.5 sm:flex">
          {TYPING_DATA.KBROWS.map((row, ri) => (
            <div key={ri} className="flex w-full justify-center gap-1.5">
              {row.map((k) => {
                const isHot = k === nextChar;
                const isHome = Boolean(TYPING_DATA.HOME[k]);
                const isSpace = k === " ";
                return (
                  <div
                    key={k}
                    className={`flex items-center justify-center rounded-lg border text-xs font-medium ${
                      isSpace ? "h-10 w-56" : "h-10 w-10"
                    } ${
                      isHot
                        ? "border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--paper)]"
                        : "border-[var(--edge)] bg-[var(--paper)] text-[var(--muted)]"
                    } ${isHome ? "border-b-2 border-b-[var(--rule-strong)]" : ""}`}
                  >
                    {isSpace ? "Space" : k.toUpperCase()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
          <RotateCcw className="h-4 w-4" />
          ຊຸດໃໝ່
        </button>
        <button className="btn" onClick={() => speak(targetText)}>
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
          ຟັງ
        </button>
        <button className="btn" onClick={() => setShowKb((v) => !v)}>
          <Keyboard className="h-4 w-4" />
          {showKb ? "ເຊື່ອງແປ້ນພິມ" : "ສະແດງແປ້ນພິມ"}
        </button>
      </div>

      {done && (
        <div className="card border-[var(--ok)] p-4">
          <div className="text-base font-bold text-[var(--ok)] tabular-nums">
            ສຳເລັດ! {wpm} WPM · ຄວາມຖືກຕ້ອງ {acc}%
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            ດີສຸດຂອງເຈົ້າ: {progress.type.best} WPM · ພິມສະສົມ {progress.type.chars} ຕົວອັກສອນ
          </div>
        </div>
      )}

      <div className="card flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="font-bold uppercase tracking-wider">ສະຖິຕິການພິມ</span>
          <span className="tabular-nums">ດີສຸດ {progress.type.best} WPM</span>
        </div>
        {progress.type.runs.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">ຍັງບໍ່ມີສະຖິຕິ</p>
        ) : (
          <div className="divide-y divide-[var(--edge)]">
            {progress.type.runs.slice(0, 8).map((r, i) => (
              <div key={`${r.t}-${i}`} className="flex items-center gap-3 py-1.5 text-xs">
                <time className="text-[var(--muted)] tabular-nums">{formatDateTime(r.t)}</time>
                <span className="tabular-nums">
                  {r.wpm} WPM · {r.acc}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
