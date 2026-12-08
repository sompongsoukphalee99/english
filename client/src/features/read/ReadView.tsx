import { useState } from "react";
import { Eye, EyeOff, HelpCircle, Volume2 } from "lucide-react";
import { STORIES } from "../../data";
import { useApp } from "../../hooks/useAppContext";

export function ReadView() {
  const { speak, record } = useApp();
  const [storyIdx, setStoryIdx] = useState(0);
  const [showLao, setShowLao] = useState(true);
  const [qIdx, setQIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [quizSummary, setQuizSummary] = useState("");

  const story = STORIES[storyIdx] ?? STORIES[0];
  const currentQ = qIdx !== null ? story.q[qIdx] : null;

  function answer(opt: string) {
    if (!currentQ || selected !== null) return;
    setSelected(opt);
    const ok = opt === currentQ.a;
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);

    setTimeout(() => {
      if (qIdx! + 1 >= story.q.length) {
        record(`read_${story.id}`, nextScore, `ບົດອ່ານ "${story.t}" ໄດ້ ${nextScore}/${story.q.length}`, 2);
        setQuizSummary(`ຈົບຄຳຖາມ! ໄດ້ ${nextScore} / ${story.q.length}`);
        setQIdx(null);
        setSelected(null);
      } else {
        setQIdx((i) => (i ?? 0) + 1);
        setSelected(null);
      }
    }, 700);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="pill-strip">
        {STORIES.map((s, i) => (
          <button
            key={s.id}
            className="chip"
            aria-pressed={storyIdx === i}
            onClick={() => {
              setStoryIdx(i);
              setQIdx(null);
              setQuizSummary("");
            }}
          >
            {s.t}
          </button>
        ))}
      </div>

      <div className="card flex flex-col gap-2 p-5">
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="font-print text-xl font-bold text-[var(--accent)]">{story.t}</h2>
          <span className="text-xs text-[var(--muted)]">ລະດັບ {story.lv}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {story.s.map(([en, lo], i) => (
            <button
              key={i}
              className="flex cursor-pointer flex-col rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--accent-soft)]"
              onClick={() => speak(en)}
            >
              <span className="font-print text-base text-[var(--fg)]">{en}</span>
              {showLao && <span className="text-xs text-[var(--muted)]">{lo}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => speak(story.s.map(([en]) => en).join(" "))}>
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
          ອ່ານທັງບົດ
        </button>
        <button className="btn" onClick={() => setShowLao((v) => !v)}>
          {showLao ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showLao ? "ເຊື່ອງຄຳແປ" : "ສະແດງຄຳແປ"}
        </button>
        {story.q.length > 0 && (
          <button
            className="btn btn-primary"
            onClick={() => {
              setQIdx(0);
              setScore(0);
              setSelected(null);
              setQuizSummary("");
            }}
          >
            <HelpCircle className="h-4 w-4" />
            ຕອບຄຳຖາມ ({story.q.length} ຂໍ້)
          </button>
        )}
      </div>

      {quizSummary && (
        <div className="card border-[var(--ok)] p-4 text-sm font-bold text-[var(--ok)]">
          {quizSummary}
        </div>
      )}

      {currentQ && (
        <div className="card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span className="font-bold">ຄຳຖາມທ້າຍບົດ</span>
            <span className="tabular-nums">
              {(qIdx ?? 0) + 1} / {story.q.length}
            </span>
          </div>
          <div className="font-print text-base font-bold">{currentQ.q}</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {currentQ.o.map((opt) => {
              let extra = "";
              if (selected !== null) {
                if (opt === currentQ.a) extra = "border-[var(--ok)] text-[var(--ok)] font-semibold";
                else if (opt === selected) extra = "border-[var(--bad)] text-[var(--bad)]";
              }
              return (
                <button
                  key={opt}
                  className={`card cursor-pointer p-3 text-left text-sm hover:border-[var(--accent)] ${extra}`}
                  onClick={() => answer(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
