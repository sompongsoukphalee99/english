import { useMemo, useState } from "react";
import { CheckCircle2, Mic, SkipForward, Volume2, XCircle } from "lucide-react";
import { VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { createSpeechRecognition } from "../../lib/speech";
import { normalizeEnglish, shuffled } from "../../lib/utils";

export function SpeakView() {
  const { speak, srsHit, updateProgress, record } = useApp();
  const [cat, setCat] = useState("greet");
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<{ ok?: boolean; heard?: string; error?: string } | null>(null);

  const list = useMemo(() => shuffled(VOCAB[cat]?.items ?? []).slice(0, 20), [cat, seed]);
  const item = list[idx];
  const hasSR = typeof window !== "undefined" && Boolean(createSpeechRecognition());

  function startListening() {
    if (!item || listening) return;
    const sr = createSpeechRecognition();
    if (!sr) {
      speak(item.en);
      return;
    }
    setListening(true);
    setResult(null);
    sr.lang = "en-US";
    sr.interimResults = false;
    sr.maxAlternatives = 5;

    sr.onresult = (ev) => {
      const want = normalizeEnglish(item.en);
      const alts: string[] = [];
      for (let i = 0; i < ev.results[0].length; i++) {
        alts.push(normalizeEnglish(ev.results[0][i].transcript));
      }
      const good = alts.includes(want);
      const nextDone = done + 1;
      const nextOk = okCount + (good ? 1 : 0);
      setDone(nextDone);
      setOkCount(nextOk);
      setResult({ ok: good, heard: alts[0] || "(ບໍ່ໄດ້ຍິນສຽງ)" });
      speak(item.en);

      if (good) {
        updateProgress((draft) => {
          draft.spoke = (draft.spoke ?? 0) + 1;
        });
        record(`speak_${cat}`, nextOk, `ຝຶກເວົ້າຜ່ານ: ${item.en}`, 1);
        srsHit(item.en, true);
        setTimeout(() => {
          if (idx + 1 < list.length) {
            setIdx((i) => i + 1);
            setResult(null);
          }
        }, 1400);
      }
    };

    sr.onerror = (ev) => {
      const msg =
        ev.error === "not-allowed"
          ? "ກະລຸນາອະນຸຍາດການໃຊ້ໄມໂຄຣໂຟນໃນບຣາວເຊີ"
          : ev.error === "no-speech"
          ? "ບໍ່ໄດ້ຍິນສຽງ — ລອງເວົ້າດັງຂຶ້ນ ແລະ ໃກ້ໄມກວ່ານີ້"
          : `ເກີດຂໍ້ຜິດພາດ: ${ev.error}`;
      setResult({ error: msg });
    };

    sr.onend = () => setListening(false);
    try {
      sr.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="rounded-xl bg-[var(--accent-soft)] p-3.5 text-xs text-[var(--accent)]">
        {hasSR
          ? "ກົດ ເລີ່ມເວົ້າ ແລ້ວອ່ານຄຳອອກສຽງໃສ່ໄມ ລະບົບຈະກວດວ່າອອກສຽງກົງກັບຄຳທີ່ສະແດງຫຼືບໍ່."
          : "ບຣາວເຊີນີ້ບໍ່ຮອງຮັບ Speech Recognition — ແນະນຳໃຊ້ Chrome ຫຼື Edge. ຕອນນີ້ຍັງກົດ ຟັງຕົວຢ່າງ ໄດ້ປົກກະຕິ."}
      </div>

      <div className="pill-strip">
        {Object.entries(VOCAB).map(([k, v]) => (
          <button
            key={k}
            className="chip"
            aria-pressed={cat === k}
            onClick={() => {
              setCat(k);
              setIdx(0);
              setDone(0);
              setOkCount(0);
              setResult(null);
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{done}</div>
          <div className="text-xs text-[var(--muted)]">ເວົ້າແລ້ວ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--ok)] tabular-nums">{okCount}</div>
          <div className="text-xs text-[var(--muted)]">ອອກສຽງຜ່ານ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {done ? Math.round((okCount / done) * 100) : 100}%
          </div>
          <div className="text-xs text-[var(--muted)]">ຄວາມຖືກຕ້ອງ</div>
        </div>
        <div className="card p-3">
          <div className="text-xl font-bold text-[var(--accent)] tabular-nums">
            {idx + 1} / {list.length}
          </div>
          <div className="text-xs text-[var(--muted)]">ຄຳທີ່</div>
        </div>
      </div>

      {item && (
        <div className="card flex flex-col items-center gap-2 p-7 text-center">
          <div className="text-xs uppercase tracking-widest text-[var(--muted)]">
            ອ່ານອອກສຽງໃສ່ໄມ
          </div>
          <div className="font-print text-3xl font-bold text-[var(--accent)] sm:text-4xl">
            {item.en}
          </div>
          <div className="text-sm text-[var(--muted)]">{item.lo}</div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={startListening} disabled={listening}>
          <Mic className={`h-4 w-4 ${listening ? "animate-pulse" : ""}`} />
          {listening ? "ກຳລັງຟັງ..." : "ເລີ່ມເວົ້າ"}
        </button>
        <button className="btn" onClick={() => item && speak(item.en)}>
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
          ຟັງຕົວຢ່າງ
        </button>
        <button
          className="btn"
          onClick={() => {
            if (idx + 1 < list.length) setIdx((i) => i + 1);
            else {
              setSeed((s) => s + 1);
              setIdx(0);
            }
            setResult(null);
          }}
        >
          <SkipForward className="h-4 w-4" />
          ຂ້າມ
        </button>
      </div>

      {result && (
        <div className="card flex items-start gap-3 p-4">
          {result.error ? (
            <XCircle className="h-5 w-5 shrink-0 text-[var(--bad)]" />
          ) : result.ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-[var(--bad)]" />
          )}
          <div className="text-sm">
            {result.error ? (
              <div>{result.error}</div>
            ) : result.ok ? (
              <div className="font-bold text-[var(--ok)]">ອອກສຽງຜ່ານ! ({item?.en})</div>
            ) : (
              <div>
                <div className="font-bold text-[var(--bad)]">ຍັງບໍ່ກົງ</div>
                <div className="text-xs text-[var(--muted)]">ໄດ້ຍິນເປັນ: {result.heard}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
