import { useState } from "react";
import { Volume2 } from "lucide-react";
import { PHONICS } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { shuffled } from "../../lib/utils";

type PhonicTab = "basics" | "blends" | "patterns" | "ear";

export function PhonicView() {
  const { speak, record } = useApp();
  const [tab, setTab] = useState<PhonicTab>("basics");
  const [blendCons, setBlendCons] = useState(Object.keys(PHONICS.BLENDS)[0] ?? "b");
  const [famIdx, setFamIdx] = useState(0);

  const [earList, setEarList] = useState<[string, string][]>([]);
  const [earIdx, setEarIdx] = useState(0);
  const [earScore, setEarScore] = useState(0);
  const [earTarget, setEarTarget] = useState<0 | 1>(0);
  const [earMsg, setEarMsg] = useState("");

  function startEar() {
    const picked = shuffled(PHONICS.EARPAIRS).slice(0, 10);
    const t = Math.random() < 0.5 ? 0 : 1;
    setEarList(picked);
    setEarIdx(0);
    setEarScore(0);
    setEarTarget(t);
    setEarMsg("");
    if (picked[0]) speak(picked[0][t]);
  }

  function answerEar(choice: 0 | 1) {
    const pair = earList[earIdx];
    if (!pair) return;
    const ok = choice === earTarget;
    const nextScore = earScore + (ok ? 1 : 0);
    setEarScore(nextScore);
    setEarMsg(ok ? `ຖືກ! (${pair[earTarget]})` : `ຜິດ — ຄຳທີ່ອ່ານແມ່ນ ${pair[earTarget]}`);

    setTimeout(() => {
      if (earIdx + 1 >= earList.length) {
        record("ear", nextScore, `ຝຶກຫູແຍກສຽງ ໄດ້ ${nextScore}/${earList.length}`, 2);
        setEarList([]);
        setEarMsg(`ຈົບຊຸດຝຶກຫູ! ໄດ້ ${nextScore}/${earList.length}`);
      } else {
        const nextT = Math.random() < 0.5 ? 0 : 1;
        setEarIdx((i) => i + 1);
        setEarTarget(nextT);
        speak(earList[earIdx + 1][nextT]);
      }
    }, 800);
  }

  const activePair = earList[earIdx];

  return (
    <div className="flex flex-col gap-3.5">
      {/* Apple Segmented Control for Phonics — zero endless vertical scrolling */}
      <div className="pill-strip">
        <div className="segmented">
          <button
            className="segmented-btn"
            aria-pressed={tab === "basics"}
            onClick={() => setTab("basics")}
          >
            ສະຫຼະ & ພະຍັນຊະນະ
          </button>
          <button
            className="segmented-btn"
            aria-pressed={tab === "blends"}
            onClick={() => setTab("blends")}
          >
            ປະສົມຄຳ & ກຸ່ມສຽງ
          </button>
          <button
            className="segmented-btn"
            aria-pressed={tab === "patterns"}
            onClick={() => setTab("patterns")}
          >
            Digraphs & Silent e
          </button>
          <button
            className="segmented-btn"
            aria-pressed={tab === "ear"}
            onClick={() => setTab("ear")}
          >
            ຝຶກຫູ (Quiz)
          </button>
        </div>
      </div>

      {tab === "basics" && (
        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ສະຫຼະ 5 ໂຕ — ສຽງສັ້ນ ແລະ ສຽງຍາວ (ກົດເພື່ອຟັງ)
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {PHONICS.VOWELS.map((v) => (
                <div key={v.v} className="card flex flex-col gap-1.5 p-3">
                  <div className="font-print text-2xl font-bold text-[var(--accent)]">{v.v}</div>
                  <button
                    className="cursor-pointer rounded-lg bg-[var(--surface-2)] p-2 text-left text-xs transition-transform active:scale-95 hover:bg-[var(--accent-soft)]"
                    onClick={() => speak(v.s.w)}
                  >
                    <div className="font-print text-sm font-semibold">{v.s.w}</div>
                    <div className="text-[var(--muted)]">ສັ້ນ: {v.s.lo}</div>
                  </button>
                  <button
                    className="cursor-pointer rounded-lg bg-[var(--surface-2)] p-2 text-left text-xs transition-transform active:scale-95 hover:bg-[var(--accent-soft)]"
                    onClick={() => speak(v.l.w)}
                  >
                    <div className="font-print text-sm font-semibold">{v.l.w}</div>
                    <div className="text-[var(--muted)]">ຍາວ: {v.l.lo}</div>
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ພະຍັນຊະນະ 21 ໂຕ
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
              {PHONICS.CONS.map(([c, say, ex]) => (
                <button
                  key={c}
                  className="card cursor-pointer p-2.5 text-left transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => speak(ex)}
                >
                  <div className="font-print text-lg font-bold text-[var(--accent)]">{c}</div>
                  <div className="text-xs font-semibold">{say}</div>
                  <div className="font-print text-xs text-[var(--muted)]">{ex}</div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "blends" && (
        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ພະຍັນຊະນະປະສົມສະຫຼະ
            </h3>
            <div className="pill-strip">
              {Object.keys(PHONICS.BLENDS).map((k) => (
                <button
                  key={k}
                  className="chip font-print"
                  aria-pressed={blendCons === k}
                  onClick={() => setBlendCons(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(PHONICS.BLENDS[blendCons] ?? []).map((word) => (
                <button
                  key={word}
                  className="card cursor-pointer p-3.5 text-center transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => speak(word)}
                >
                  <div className="font-print text-lg font-bold text-[var(--accent)]">{word}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ກຸ່ມຄຳສຽງທ້າຍຄືກັນ
            </h3>
            <div className="pill-strip">
              {PHONICS.FAMILIES.map((f, i) => (
                <button
                  key={f.e}
                  className="chip font-print"
                  aria-pressed={famIdx === i}
                  onClick={() => setFamIdx(i)}
                >
                  {f.e}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PHONICS.FAMILIES[famIdx]?.w.map((w) => (
                <button
                  key={w}
                  className="card cursor-pointer p-3.5 text-center transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => speak(w)}
                >
                  <div className="font-print text-lg font-bold text-[var(--accent)]">{w}</div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "patterns" && (
        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ພະຍັນຊະນະຄູ່ (Digraphs) & ສະຫຼະປະສົມ
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[...PHONICS.DIGRAPH, ...PHONICS.TEAM].map((d) => (
                <button
                  key={`${d.k}-${d.w}`}
                  className="card cursor-pointer p-3 text-left transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => speak(d.w)}
                >
                  <div className="font-print text-lg font-bold text-[var(--accent)]">{d.k}</div>
                  <div className="font-print text-sm font-semibold">{d.w}</div>
                  <div className="text-xs text-[var(--muted)]">{d.lo}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              ກົດ Silent e & ພະຍັນຊະນະຄວບ
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PHONICS.SILENT.map((s) => (
                <button
                  key={s.a}
                  className="card cursor-pointer p-3 text-center transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => speak(`${s.a}, ${s.b}`)}
                >
                  <div className="font-print text-base font-bold text-[var(--accent)]">
                    {s.a} → {s.b}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "ear" && (
        <section className="card flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">ຝຶກຫູ — ຟັງແລ້ວເລືອກຄຳທີ່ໄດ້ຍິນ</h3>
              <p className="text-xs text-[var(--muted)]">ສອງຄຳທີ່ສຽງໃກ້ກັນຫຼາຍ (10 ຂໍ້)</p>
            </div>
            <button className="btn btn-primary" onClick={startEar}>
              {activePair ? "ເລີ່ມໃໝ່" : "ເລີ່ມຝຶກຫູ"}
            </button>
          </div>

          {activePair && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <button className="btn" onClick={() => speak(activePair[earTarget])}>
                  <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                  ຟັງອີກ
                </button>
                <span className="text-xs text-[var(--muted)] tabular-nums">
                  ຂໍ້ {earIdx + 1} / {earList.length} · ຖືກ {earScore}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  className="card cursor-pointer p-5 text-center transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => answerEar(0)}
                >
                  <div className="font-print text-xl font-bold text-[var(--accent)]">
                    {activePair[0]}
                  </div>
                </button>
                <button
                  className="card cursor-pointer p-5 text-center transition-all active:scale-95 hover:border-[var(--accent)]"
                  onClick={() => answerEar(1)}
                >
                  <div className="font-print text-xl font-bold text-[var(--accent)]">
                    {activePair[1]}
                  </div>
                </button>
              </div>
            </div>
          )}
          {earMsg && <div className="text-xs font-medium text-[var(--accent)]">{earMsg}</div>}
        </section>
      )}
    </div>
  );
}
