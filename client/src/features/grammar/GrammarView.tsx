import { useState } from "react";
import { Volume2 } from "lucide-react";
import { GRAMMAR } from "../../data";
import { useApp } from "../../hooks/useAppContext";

function thirdPersonVerb(v: string): string {
  if (v.endsWith("s") || v.endsWith("x") || v.endsWith("ch") || v.endsWith("sh") || v.endsWith("o")) {
    return `${v}es`;
  }
  return `${v}s`;
}

export function GrammarView() {
  const { speak, record } = useApp();
  const [topicId, setTopicId] = useState<string>(GRAMMAR.GTOPIC[0]?.id ?? "svo");

  const [sIdx, setSIdx] = useState(0);
  const [vIdx, setVIdx] = useState(0);
  const [oIdx, setOIdx] = useState(0);

  const [drillIdx, setDrillIdx] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);

  const topic = GRAMMAR.GTOPIC.find((t) => t.id === topicId) ?? GRAMMAR.GTOPIC[0];
  const subj = GRAMMAR.SUBJ[sIdx];
  const verb = GRAMMAR.VERB[vIdx];
  const obj = GRAMMAR.OBJ[oIdx];
  const verbForm = subj.s ? thirdPersonVerb(verb.en) : verb.en;
  const svoEn = `${subj.en} ${verbForm} ${obj.en}.`;
  const svoLo = `${subj.lo}${verb.lo}${obj.lo}`;

  const drillQuestions = topic?.drill ?? [];
  const currentDrill = drillIdx !== null ? drillQuestions[drillIdx] : null;

  function answerDrill(opt: string) {
    if (!currentDrill || selected !== null || !topic) return;
    setSelected(opt);
    const ok = opt === currentDrill.a;
    const nextScore = drillScore + (ok ? 1 : 0);
    setDrillScore(nextScore);

    setTimeout(() => {
      if (drillIdx! + 1 >= drillQuestions.length) {
        record(
          `gram_${topic.id}`,
          nextScore,
          `ໄວຍາກອນ ${topic.t} ໄດ້ ${nextScore}/${drillQuestions.length}`,
          1
        );
        setDrillIdx(null);
        setSelected(null);
      } else {
        setDrillIdx((i) => (i ?? 0) + 1);
        setSelected(null);
      }
    }, 850);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="pill-strip">
        {GRAMMAR.GTOPIC.map((t) => (
          <button
            key={t.id}
            className="chip"
            aria-pressed={topicId === t.id}
            onClick={() => {
              setTopicId(t.id);
              setDrillIdx(null);
              setDrillScore(0);
              setSelected(null);
            }}
          >
            {t.t}
          </button>
        ))}
      </div>

      {topic?.builder ? (
        <>
          <div
            className="card flex cursor-pointer flex-col items-center gap-2 p-6 text-center"
            onClick={() => speak(svoEn)}
          >
            <div className="flex items-center gap-2 font-print text-2xl font-bold text-[var(--accent)]">
              <Volume2 className="h-5 w-5" />
              {svoEn}
            </div>
            <div className="text-base">{svoLo}</div>
            {subj.s && (
              <div className="text-xs text-[var(--mid)]">
                ສັງເກດ: {subj.en} ເປັນເອກະພົດບຸລຸດທີ 3 ຈຶ່ງຕື່ມ s ເປັນ &ldquo;{verbForm}&rdquo;
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="card flex flex-col gap-1.5 p-3">
              <h3 className="text-xs font-bold text-[var(--muted)]">ປະທານ (Subject)</h3>
              {GRAMMAR.SUBJ.map((s, i) => (
                <button
                  key={s.en}
                  className="chip justify-between"
                  aria-pressed={sIdx === i}
                  onClick={() => setSIdx(i)}
                >
                  <span className="font-print">{s.en}</span>
                  <span className="text-xs opacity-75">{s.lo}</span>
                </button>
              ))}
            </div>
            <div className="card flex flex-col gap-1.5 p-3">
              <h3 className="text-xs font-bold text-[var(--muted)]">ຄຳກິລິຍາ (Verb)</h3>
              {GRAMMAR.VERB.map((v, i) => (
                <button
                  key={v.en}
                  className="chip justify-between"
                  aria-pressed={vIdx === i}
                  onClick={() => setVIdx(i)}
                >
                  <span className="font-print">{subj.s ? thirdPersonVerb(v.en) : v.en}</span>
                  <span className="text-xs opacity-75">{v.lo}</span>
                </button>
              ))}
            </div>
            <div className="card flex flex-col gap-1.5 p-3">
              <h3 className="text-xs font-bold text-[var(--muted)]">ກຳມະ (Object)</h3>
              {GRAMMAR.OBJ.map((o, i) => (
                <button
                  key={o.en}
                  className="chip justify-between"
                  aria-pressed={oIdx === i}
                  onClick={() => setOIdx(i)}
                >
                  <span className="font-print">{o.en}</span>
                  <span className="text-xs opacity-75">{o.lo}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : topic ? (
        <>
          <div className="card border-l-4 border-l-[var(--accent)] p-4">
            <h3 className="text-base font-bold">{topic.t}</h3>
            {topic.rule && (
              <p
                className="mt-1 text-sm leading-relaxed text-[var(--fg)]"
                dangerouslySetInnerHTML={{ __html: topic.rule }}
              />
            )}
          </div>

          {topic.ex && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {topic.ex.map((ex) => (
                <button
                  key={ex.en}
                  className="card flex cursor-pointer items-center gap-2.5 p-3 text-left hover:border-[var(--accent)]"
                  onClick={() => speak(ex.en)}
                >
                  <Volume2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div>
                    <div className="font-print text-sm font-semibold text-[var(--accent)]">
                      {ex.en}
                    </div>
                    <div className="text-xs text-[var(--muted)]">{ex.lo}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {drillQuestions.length > 0 && (
            <div className="flex flex-col gap-3">
              <button
                className="btn btn-primary self-start"
                onClick={() => {
                  setDrillIdx(0);
                  setDrillScore(0);
                  setSelected(null);
                }}
              >
                ເລີ່ມແບບຝຶກ ({drillQuestions.length} ຂໍ້)
              </button>

              {currentDrill && (
                <div className="card flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                    <span className="font-bold">ຄຳຖາມ</span>
                    <span className="tabular-nums">
                      {(drillIdx ?? 0) + 1} / {drillQuestions.length} · ຖືກ {drillScore}
                    </span>
                  </div>
                  <div className="font-print text-lg font-bold text-[var(--accent)]">
                    {currentDrill.q}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {currentDrill.o.map((opt) => {
                      let extra = "";
                      if (selected !== null) {
                        if (opt === currentDrill.a)
                          extra = "border-[var(--ok)] text-[var(--ok)] font-semibold";
                        else if (opt === selected) extra = "border-[var(--bad)] text-[var(--bad)]";
                      }
                      return (
                        <button
                          key={opt}
                          className={`card cursor-pointer p-3 text-left text-sm hover:border-[var(--accent)] ${extra}`}
                          onClick={() => answerDrill(opt)}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== null && currentDrill.why && (
                    <div className="rounded-lg bg-[var(--accent-soft)] p-2.5 text-xs text-[var(--accent)]">
                      {currentDrill.why}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
