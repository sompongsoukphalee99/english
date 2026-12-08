import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronRight, RotateCcw } from "lucide-react";
import { CODE_LESSONS } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { formatDateTime, formatTimeMs } from "../../lib/utils";

export function CodeView() {
  const { progress, updateProgress, record } = useApp();
  const [lang, setLang] = useState("go");
  const [idx, setIdx] = useState(0);

  const [pos, setPos] = useState(0);
  const [marks, setMarks] = useState<number[]>([]);
  const [typed, setTyped] = useState(0);
  const [errs, setErrs] = useState(0);
  const [startMs, setStartMs] = useState(0);
  const [endMs, setEndMs] = useState(0);
  const [nowMs, setNowMs] = useState(0);
  const [done, setDone] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const langObj = CODE_LESSONS[lang] ?? CODE_LESSONS.js;
  const item = langObj.items[idx] ?? langObj.items[0];
  const text = item.c;

  const resetLesson = useCallback((nextText: string) => {
    let startPos = 0;
    const initMarks: number[] = [];
    while (startPos < nextText.length && (nextText[startPos] === " " || nextText[startPos] === "\t")) {
      initMarks[startPos] = 0;
      startPos++;
    }
    setPos(startPos);
    setMarks(initMarks);
    setTyped(0);
    setErrs(0);
    setStartMs(0);
    setEndMs(0);
    setNowMs(0);
    setDone(false);
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  useEffect(() => {
    resetLesson(text);
  }, [lang, idx, text, resetLesson]);

  useEffect(() => {
    if (!startMs || done) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [startMs, done]);

  const elapsedMs = startMs ? (done ? endMs - startMs : Math.max(0, nowMs - startMs)) : 0;
  const mins = elapsedMs / 60_000;
  const cpm = mins > 0.0008 ? Math.round(pos / mins) : 0;
  const acc = typed ? Math.max(0, Math.round(((typed - errs) / typed) * 100)) : 100;
  const currentLine = text.slice(0, pos).split("\n").length;
  const totalLines = text.split("\n").length;

  function processChar(got: string) {
    if (done) return;
    const now = Date.now();
    const s0 = startMs || now;
    if (!startMs) {
      setStartMs(s0);
      setNowMs(now);
    }

    const want = text[pos];
    const isErr = got !== want;
    const nextTyped = typed + 1;
    const nextErrs = errs + (isErr ? 1 : 0);
    const nextMarks = [...marks];
    nextMarks[pos] = isErr ? 1 : 0;

    let nextPos = pos + 1;
    if (got === "\n") {
      while (nextPos < text.length && (text[nextPos] === " " || text[nextPos] === "\t")) {
        nextMarks[nextPos] = 0;
        nextPos++;
      }
    }

    setTyped(nextTyped);
    setErrs(nextErrs);
    setMarks(nextMarks);
    setPos(nextPos);

    if (nextPos >= text.length) {
      const finishTime = Date.now();
      setDone(true);
      setEndMs(finishTime);
      const finalMins = Math.max(0.001, (finishTime - s0) / 60_000);
      const finalCpm = Math.round(nextPos / finalMins);
      const finalAcc = Math.max(0, Math.round(((nextTyped - nextErrs) / nextTyped) * 100));

      updateProgress((draft) => {
        draft.code.best = Math.max(draft.code.best, finalCpm);
        if (finalAcc >= 95) draft.code.done[`${lang}:${idx}`] = 1;
        draft.code.runs.unshift({
          t: finishTime,
          cpm: finalCpm,
          acc: finalAcc,
          l: langObj.label,
          n: item.t,
        });
        draft.code.runs = draft.code.runs.slice(0, 40);
      });
      record("code_cpm", finalCpm, `ຂຽນໂຄ້ດ ${langObj.label}: ${item.t} (${finalCpm} CPM · ${finalAcc}%)`, 2);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (done) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      if (pos > 0) {
        const nextMarks = [...marks];
        nextMarks[pos - 1] = 0;
        setMarks(nextMarks);
        setPos(pos - 1);
      }
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      processChar("\n");
    }
  }

  // Handles both desktop printable chars AND mobile virtual keyboards reliably
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    if (!val) return;
    for (const ch of val) {
      processChar(ch);
    }
    e.target.value = "";
  }

  function nextLesson() {
    setIdx((i) => (i + 1) % langObj.items.length);
  }

  const totalLessons = Object.values(CODE_LESSONS).reduce((sum, l) => sum + l.items.length, 0);
  const completedLessons = Object.keys(progress.code.done).length;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Language Selector (includes Go!) */}
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(CODE_LESSONS).map(([key, l]) => (
          <button
            key={key}
            className="chip"
            aria-pressed={lang === key}
            onClick={() => {
              setLang(key);
              setIdx(0);
            }}
          >
            {l.label} ({l.items.length})
          </button>
        ))}
      </div>

      {/* Lesson Selector */}
      <div className="flex flex-wrap gap-1.5">
        {langObj.items.map((it, i) => {
          const passed = Boolean(progress.code.done[`${lang}:${i}`]);
          return (
            <button
              key={it.t}
              className="chip"
              aria-pressed={idx === i}
              onClick={() => setIdx(i)}
            >
              {passed && <Check className="h-3.5 w-3.5" />}
              {it.t}
            </button>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{cpm}</div>
          <div className="text-xs text-[var(--muted)]">ຕົວຕໍ່ນາທີ (CPM)</div>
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
            {currentLine} / {totalLines}
          </div>
          <div className="text-xs text-[var(--muted)]">ແຖວ</div>
        </div>
      </div>

      {/* Interactive Code Box */}
      <div
        className="card relative cursor-text overflow-x-auto p-4 font-mono text-sm leading-relaxed sm:text-base"
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
      >
        <textarea
          ref={inputRef}
          className="pointer-events-none absolute h-px w-px opacity-0"
          aria-label="ພິມໂຄ້ດຕາມຕົວຢ່າງ"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />
        <pre className="m-0 whitespace-pre-wrap break-words" style={{ tabSize: 2 }}>
          {text.split("").map((ch, i) => {
            const stateClass =
              i < pos
                ? marks[i]
                  ? "bg-[var(--bad-soft)] text-[var(--bad)] rounded"
                  : "text-[var(--ok)]"
                : i === pos
                ? "bg-[var(--accent)] text-[var(--paper)] rounded"
                : "text-[var(--muted)]";
            if (ch === "\n") {
              return (
                <React.Fragment key={i}>
                  <span className={`opacity-45 ${stateClass}`}>↵</span>
                  {"\n"}
                </React.Fragment>
              );
            }
            return (
              <span key={i} className={stateClass}>
                {ch}
              </span>
            );
          })}
        </pre>
      </div>

      {/* Explanations */}
      <div className="card border-l-4 border-l-[var(--accent)] p-4">
        <div className="mb-1.5 font-mono text-sm font-bold text-[var(--accent)]">
          {item.t} · {langObj.label}
        </div>
        <ul className="m-0 flex flex-col gap-1 pl-4 text-xs text-[var(--fg)] sm:text-sm">
          {item.x.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => resetLesson(text)}>
          <RotateCcw className="h-4 w-4" />
          ເລີ່ມໃໝ່
        </button>
        <button className="btn" onClick={nextLesson}>
          ບົດຕໍ່ໄປ
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {done && (
        <div className="card flex flex-col gap-2 border-[var(--ok)] p-4">
          <div className="text-base font-bold text-[var(--ok)] tabular-nums">
            ສຳເລັດ! {cpm} CPM · ຖືກ {acc}%
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            ພິມຜິດ {errs} ຕົວ ຈາກ {typed} ຕົວ · ດີສຸດ {progress.code.best} CPM
          </div>
        </div>
      )}

      {/* History */}
      <div className="card flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <span className="font-bold uppercase tracking-wider">ສະຖິຕິການຂຽນໂຄ້ດ</span>
          <span className="tabular-nums">
            ຜ່ານແລ້ວ {completedLessons} / {totalLessons} ບົດ · ດີສຸດ {progress.code.best} CPM
          </span>
        </div>
        {progress.code.runs.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">ຍັງບໍ່ມີ — ພິມຈົບບົດທຳອິດແລ້ວສະຖິຕິຈະມາຢູ່ນີ້</p>
        ) : (
          <div className="divide-y divide-[var(--edge)]">
            {progress.code.runs.slice(0, 10).map((r, i) => (
              <div key={`${r.t}-${i}`} className="flex items-center gap-3 py-1.5 text-xs">
                <time className="shrink-0 text-[var(--muted)] tabular-nums">
                  {formatDateTime(r.t)}
                </time>
                <span className="tabular-nums">
                  {r.cpm} CPM · {r.acc}% · <strong>{r.l}</strong> — {r.n}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
