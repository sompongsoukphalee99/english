import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, Volume2, XCircle } from "lucide-react";
import { useApp } from "../../hooks/useAppContext";
import { normalizeEnglish, numberToEnglish } from "../../lib/utils";

const RANGES = [
  { id: "20", label: "0–20", min: 0, max: 20 },
  { id: "100", label: "0–100", min: 0, max: 100 },
  { id: "1k", label: "100–1,000", min: 100, max: 1000 },
  { id: "100k", label: "1,000–100,000", min: 1000, max: 100000 },
  { id: "1m", label: "ຮອດ 1,000,000", min: 10000, max: 1000000 },
];

function pickNum(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function NumbersView() {
  const { speak, record } = useApp();
  const [rangeId, setRangeId] = useState("100");
  const [dir, setDir] = useState<"n2w" | "w2n">("n2w");
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[1];

  const [num, setNum] = useState(() => pickNum(range.min, range.max));
  const [input, setInput] = useState("");
  const [done, setDone] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [badCount, setBadCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; answer: string } | null>(null);

  const word = numberToEnglish(num);
  const acc = done ? Math.round((okCount / done) * 100) : 100;

  function nextQuestion(nextMin = range.min, nextMax = range.max) {
    setNum(pickNum(nextMin, nextMax));
    setInput("");
    setFeedback(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (feedback) {
      nextQuestion();
      return;
    }
    const expected = dir === "n2w" ? word : String(num);
    const isOk =
      dir === "n2w"
        ? normalizeEnglish(input).replace(/-/g, " ") === normalizeEnglish(word).replace(/-/g, " ")
        : input.replace(/[,\s]/g, "") === String(num);

    const nextDone = done + 1;
    const nextOk = okCount + (isOk ? 1 : 0);
    setDone(nextDone);
    if (isOk) setOkCount(nextOk);
    else setBadCount((b) => b + 1);
    setFeedback({ ok: isOk, answer: expected });
    speak(word);

    if (isOk) {
      record("num_ok", nextOk, `ຝຶກຕົວເລກ ${num.toLocaleString()} (${word})`, 1);
      setTimeout(() => nextQuestion(), 800);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-1.5">
        {RANGES.map((r) => (
          <button
            key={r.id}
            className="chip"
            aria-pressed={rangeId === r.id}
            onClick={() => {
              setRangeId(r.id);
              nextQuestion(r.min, r.max);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          className="chip"
          aria-pressed={dir === "n2w"}
          onClick={() => {
            setDir("n2w");
            nextQuestion();
          }}
        >
          ເຫັນເລກ → ພິມຄຳອ່ານ
        </button>
        <button
          className="chip"
          aria-pressed={dir === "w2n"}
          onClick={() => {
            setDir("w2n");
            nextQuestion();
          }}
        >
          ເຫັນຄຳອ່ານ → ພິມຕົວເລກ
        </button>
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
          <div className="text-xl font-bold text-[var(--bad)] tabular-nums">{badCount}</div>
          <div className="text-xs text-[var(--muted)]">ຜິດ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{acc}%</div>
          <div className="text-xs text-[var(--muted)]">ຄວາມຖືກຕ້ອງ</div>
        </div>
      </div>

      <div className="card flex items-center gap-3 p-5">
        <button className="btn" onClick={() => speak(word)} aria-label="ຟັງສຽງ">
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div className="font-print text-2xl font-bold text-[var(--accent)] tabular-nums sm:text-3xl">
            {dir === "n2w" ? num.toLocaleString() : word}
          </div>
          <div className="text-xs text-[var(--muted)]">
            {dir === "n2w" ? "ພິມຄຳອ່ານພາສາອັງກິດ" : "ພິມຕົວເລກ"}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          className="input-field min-w-[200px] flex-1"
          placeholder={dir === "n2w" ? "ເຊັ່ນ twenty-five..." : "ເຊັ່ນ 25..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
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
        <button
          type="button"
          className="btn"
          onClick={() => {
            setFeedback({ ok: false, answer: dir === "n2w" ? word : String(num) });
            speak(word);
          }}
        >
          <Eye className="h-4 w-4" />
          ເບິ່ງຄຳຕອບ
        </button>
      </form>

      {feedback && (
        <div className="card flex items-center gap-3 p-4">
          {feedback.ok ? (
            <CheckCircle2 className="h-5 w-5 text-[var(--ok)]" />
          ) : (
            <XCircle className="h-5 w-5 text-[var(--bad)]" />
          )}
          <div>
            <div className={`text-sm font-bold ${feedback.ok ? "text-[var(--ok)]" : "text-[var(--bad)]"}`}>
              {feedback.ok ? "ຖືກຕ້ອງ!" : "ຄຳຕອບທີ່ຖືກ"}
            </div>
            <div className="font-print text-base text-[var(--accent)]">{feedback.answer}</div>
          </div>
        </div>
      )}
    </div>
  );
}
