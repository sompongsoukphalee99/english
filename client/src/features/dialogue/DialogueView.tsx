import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, MessageSquare, Play, Users, Volume2 } from "lucide-react";
import { DIALOGUES } from "../../data";
import { useApp } from "../../hooks/useAppContext";

export function DialogueView() {
  const { progress, speak, record, updateProgress } = useApp();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [roleplay, setRoleplay] = useState(false);
  const [showLao, setShowLao] = useState(true);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const scenario = DIALOGUES[scenarioIdx] ?? DIALOGUES[0];
  const completedCount = Object.keys(progress.done).filter((k) => k.startsWith("dlg_")).length;
  const isDone = Boolean(progress.done[`dlg_${scenario.id}`]);

  function playAll() {
    const fullText = scenario.lines.map((l) => l.en).join(". ");
    speak(fullText);
  }

  function markPracticed() {
    updateProgress((draft) => {
      draft.done[`dlg_${scenario.id}`] = Date.now();
    });
    const nextCount = isDone ? completedCount : completedCount + 1;
    record("dialogue_done", nextCount, `ຝຶກບົດສົນທະນາ: ${scenario.title} (${scenario.lo})`, 2);
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Scenario Selector — compact single-row strip */}
      <div className="pill-strip">
        {DIALOGUES.map((d, i) => {
          const done = Boolean(progress.done[`dlg_${d.id}`]);
          return (
            <button
              key={d.id}
              className="chip"
              aria-pressed={scenarioIdx === i}
              onClick={() => {
                setScenarioIdx(i);
                setRevealed({});
              }}
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5" />}
              <span>{d.lo}</span>
              <span className="text-[10px] opacity-70">{d.level}</span>
            </button>
          );
        })}
      </div>

      {/* Header Card */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-print text-lg font-bold text-[var(--accent)]">{scenario.title}</h2>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              {scenario.level}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            {scenario.lo} · ບົດບາດ: <strong>{scenario.roleA}</strong> ↔ <strong>{scenario.roleB}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button className="btn text-xs" onClick={playAll}>
            <Play className="h-3.5 w-3.5 text-[var(--accent)]" />
            ຟັງທັງໝົດ
          </button>
          <button
            className={`btn text-xs ${roleplay ? "btn-primary" : ""}`}
            onClick={() => {
              setRoleplay((r) => !r);
              setRevealed({});
            }}
          >
            <Users className="h-3.5 w-3.5" />
            {roleplay ? "ໂໝດ Roleplay: ເປີດ" : "ຝຶກສວມບົດບາດ (B)"}
          </button>
          <button className="btn text-xs" onClick={() => setShowLao((v) => !v)}>
            {showLao ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showLao ? "ເຊື່ອງຄຳແປ" : "ສະແດງຄຳແປ"}
          </button>
        </div>
      </div>

      {roleplay && (
        <div className="rounded-xl bg-[var(--accent-soft)] p-3 text-xs text-[var(--accent)]">
          ໂໝດ Roleplay: ລະບົບຈະເຊື່ອງບົດພາສາອັງກິດຂອງ <strong>{scenario.roleB}</strong>. ໃຫ້ເຈົ້າເບິ່ງຄຳແປລາວແລ້ວລອງເວົ້າເປັນພາສາອັງກິດກ່ອນ ຈາກນັ້ນກົດທີ່ກ່ອງເພື່ອເປີດເບິ່ງສະເລີຍ ແລະ ຟັງສຽງ.
        </div>
      )}

      {/* Chat-style Dialogue Lines */}
      <div className="card flex flex-col gap-3 p-4">
        {scenario.lines.map((line, idx) => {
          const isB = line.speaker === "B";
          const hiddenText = roleplay && isB && !revealed[idx];

          return (
            <div
              key={idx}
              className={`flex flex-col ${isB ? "items-end" : "items-start"}`}
            >
              <span className="mb-1 text-[11px] font-semibold text-[var(--muted)]">
                {line.role}
              </span>
              <button
                className={`flex max-w-[90%] cursor-pointer flex-col gap-1 rounded-2xl border p-3.5 text-left transition-colors sm:max-w-[78%] ${
                  isB
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--edge)] bg-[var(--bg)] hover:border-[var(--rule-strong)]"
                }`}
                onClick={() => {
                  if (hiddenText) {
                    setRevealed((r) => ({ ...r, [idx]: true }));
                  }
                  speak(line.en);
                }}
              >
                <div className="flex items-start gap-2">
                  <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  {hiddenText ? (
                    <span className="text-sm font-medium italic text-[var(--accent)]">
                      [ກົດເພື່ອເປີດສະເລີຍ & ຟັງສຽງ]
                    </span>
                  ) : (
                    <span className="font-print text-sm font-semibold text-[var(--fg)] sm:text-base">
                      {line.en}
                    </span>
                  )}
                </div>
                {(showLao || hiddenText) && (
                  <div className="pl-6 text-xs text-[var(--muted)]">{line.lo}</div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--muted)] tabular-nums">
          ຝຶກແລ້ວ {completedCount} / {DIALOGUES.length} ສະຖານະການ
        </span>
        <button
          className={`btn ${isDone ? "border-[var(--ok)] text-[var(--ok)]" : "btn-primary"}`}
          onClick={markPracticed}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isDone ? "ຝຶກບົດນີ້ແລ້ວ" : "ໝາຍວ່າຝຶກຈົບແລ້ວ"}
        </button>
      </div>
    </div>
  );
}
