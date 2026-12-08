import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Search, Volume2, XCircle } from "lucide-react";
import { IRREGULAR_VERBS, PHRASAL_VERBS } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { normalizeEnglish, shuffled } from "../../lib/utils";

export function VerbsView() {
  const { speak, record } = useApp();
  const [tab, setTab] = useState<"irregular" | "phrasal" | "drill">("irregular");
  const [query, setQuery] = useState("");

  // Drill state
  const [seed, setSeed] = useState(0);
  const drillList = useMemo(() => shuffled(IRREGULAR_VERBS).slice(0, 10), [seed]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [v2In, setV2In] = useState("");
  const [v3In, setV3In] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; v2: string; v3: string } | null>(null);
  const [done, setDone] = useState(false);

  const filteredIrregular = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return IRREGULAR_VERBS;
    return IRREGULAR_VERBS.filter(
      (v) =>
        v.v1.includes(q) || v.v2.includes(q) || v.v3.includes(q) || v.lo.includes(q)
    );
  }, [query]);

  const filteredPhrasal = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHRASAL_VERBS;
    return PHRASAL_VERBS.filter((p) => p.en.includes(q) || p.lo.includes(q));
  }, [query]);

  const current = drillList[idx];

  function submitDrill(e: React.FormEvent) {
    e.preventDefault();
    if (!current || done) return;
    if (feedback) {
      if (idx + 1 >= drillList.length) {
        setDone(true);
        record("verbs_drill", score, `ທົດສອບກິລິຍາ 3 ຊ່ອງ ໄດ້ ${score}/${drillList.length}`, 2);
      } else {
        setIdx((i) => i + 1);
        setV2In("");
        setV3In("");
        setFeedback(null);
      }
      return;
    }

    const v2Ok = current.v2
      .split("/")
      .map((s) => normalizeEnglish(s))
      .includes(normalizeEnglish(v2In));
    const v3Ok = normalizeEnglish(v3In) === normalizeEnglish(current.v3);
    const ok = v2Ok && v3Ok;
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);
    setFeedback({ ok, v2: current.v2, v3: current.v3 });
    speak(`${current.v1}, ${current.v2.split("/")[0]}, ${current.v3}`);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-1.5">
        <button
          className="chip"
          aria-pressed={tab === "irregular"}
          onClick={() => setTab("irregular")}
        >
          ກິລິຍາ 3 ຊ່ອງ ({IRREGULAR_VERBS.length})
        </button>
        <button
          className="chip"
          aria-pressed={tab === "phrasal"}
          onClick={() => setTab("phrasal")}
        >
          Phrasal Verbs ({PHRASAL_VERBS.length})
        </button>
        <button
          className="chip"
          aria-pressed={tab === "drill"}
          onClick={() => setTab("drill")}
        >
          ທົດສອບກິລິຍາ 3 ຊ່ອງ
        </button>
      </div>

      {tab !== "drill" && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            className="input-field w-full pl-10"
            placeholder="ຄົ້ນຫາຄຳກິລິຍາ (ລາວ ຫຼື ອັງກິດ)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {tab === "irregular" && (
        <div className="card divide-y divide-[var(--edge)] overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 bg-[var(--bg)] px-4 py-2 text-xs font-bold text-[var(--muted)]">
            <span>V1 (ປັດຈຸບັນ)</span>
            <span>V2 (ອະດີດ)</span>
            <span>V3 (ຊ່ອງ 3)</span>
            <span className="w-8" />
          </div>
          {filteredIrregular.map((v) => (
            <div key={v.v1} className="flex flex-col gap-1 px-4 py-2.5">
              <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
                <span className="font-print text-sm font-bold text-[var(--accent)]">{v.v1}</span>
                <span className="font-print text-sm font-medium">{v.v2}</span>
                <span className="font-print text-sm font-medium">{v.v3}</span>
                <button
                  className="btn p-1.5"
                  onClick={() => speak(`${v.v1}, ${v.v2.split("/")[0]}, ${v.v3}`)}
                  aria-label={`ຟັງສຽງ ${v.v1}`}
                >
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                </button>
              </div>
              <div className="text-xs text-[var(--muted)]">
                {v.lo} · <span className="font-print">{v.ex}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "phrasal" && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {filteredPhrasal.map((p) => (
            <button
              key={p.en}
              className="card flex cursor-pointer items-start gap-3 p-3.5 text-left hover:border-[var(--accent)]"
              onClick={() => speak(`${p.en}. ${p.ex}`)}
            >
              <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div className="min-w-0 flex-1">
                <div className="font-print text-base font-bold text-[var(--accent)]">{p.en}</div>
                <div className="text-xs font-medium">{p.lo}</div>
                <div className="mt-1 font-print text-xs text-[var(--muted)]">{p.ex}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === "drill" && (
        <div className="flex flex-col gap-3">
          {done ? (
            <div className="card flex flex-col items-center gap-3 p-6 text-center">
              <CheckCircle2 className="h-10 w-10 text-[var(--ok)]" />
              <div className="text-2xl font-bold tabular-nums">
                {score} / {drillList.length}
              </div>
              <p className="text-xs text-[var(--muted)]">
                {score >= 8 ? "ເກັ່ງຫຼາຍ! ຜ່ານເກນ 8/10 ແລ້ວ" : "ລອງຝຶກອີກຮອບເພື່ອຈື່ໃຫ້ແໜ້ນ"}
              </p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSeed((s) => s + 1);
                  setIdx(0);
                  setScore(0);
                  setV2In("");
                  setV3In("");
                  setFeedback(null);
                  setDone(false);
                }}
              >
                <RotateCcw className="h-4 w-4" />
                ທົດສອບຊຸດໃໝ່
              </button>
            </div>
          ) : current ? (
            <>
              <div className="card flex items-center justify-between p-5">
                <div>
                  <div className="text-xs text-[var(--muted)]">ພິມຮູບ V2 ແລະ V3 ຂອງຄຳວ່າ:</div>
                  <div className="font-print text-3xl font-bold text-[var(--accent)]">
                    {current.v1}
                  </div>
                  <div className="text-sm text-[var(--muted)]">{current.lo}</div>
                </div>
                <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
                  {idx + 1} / {drillList.length}
                </span>
              </div>

              <form onSubmit={submitDrill} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  className="input-field"
                  placeholder="V2 (ອະດີດ)..."
                  value={v2In}
                  onChange={(e) => setV2In(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                <input
                  className="input-field"
                  placeholder="V3 (ຊ່ອງ 3)..."
                  value={v3In}
                  onChange={(e) => setV3In(e.target.value)}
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
                    "ກວດຄຳຕອບ"
                  )}
                </button>
              </form>

              {feedback && (
                <div className="card flex items-center gap-3 p-4">
                  {feedback.ok ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--ok)]" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[var(--bad)]" />
                  )}
                  <div className="text-sm">
                    <div className={`font-bold ${feedback.ok ? "text-[var(--ok)]" : "text-[var(--bad)]"}`}>
                      {feedback.ok ? "ຖືກຕ້ອງ!" : "ຄຳຕອບທີ່ຖືກ:"}
                    </div>
                    <div className="font-print text-[var(--accent)]">
                      {current.v1} → {feedback.v2} → {feedback.v3}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
