import { useMemo, useState } from "react";
import { Check, Search, Volume2 } from "lucide-react";
import { VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";

export function FindView() {
  const { progress, speak, toggleKnown } = useApp();
  const [query, setQuery] = useState("");

  const allEntries = useMemo(() => {
    const out: { en: string; lo: string; cat: string }[] = [];
    for (const group of Object.values(VOCAB)) {
      for (const item of group.items) {
        out.push({ en: item.en, lo: item.lo, cat: group.label });
      }
    }
    return out;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 50);
    return allEntries
      .filter((item) => item.en.toLowerCase().includes(q) || item.lo.toLowerCase().includes(q))
      .slice(0, 80);
  }, [query, allEntries]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <input
          className="input-field w-full pl-10"
          placeholder="ພິມຄຳລາວ ຫຼື ພາສາອັງກິດ ເພື່ອຄົ້ນຫາ..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="text-xs text-[var(--muted)] tabular-nums">
        ພົບ {results.length} ຄຳ {query.trim() ? "" : `(ສະແດງ 50 ຄຳທຳອິດ ຈາກທັງໝົດ ${allEntries.length} ຄຳ)`}
      </div>

      <div className="card divide-y divide-[var(--edge)] px-4">
        {results.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--muted)]">ບໍ່ພົບຄຳທີ່ຄົ້ນຫາ</div>
        ) : (
          results.map((item) => {
            const known = Boolean(progress.known[item.en]);
            return (
              <div key={`${item.cat}-${item.en}`} className="flex items-center gap-3 py-2.5">
                <button
                  className="btn p-1.5"
                  onClick={() => speak(item.en)}
                  aria-label={`ຟັງສຽງ ${item.en}`}
                >
                  <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="font-print text-base font-semibold text-[var(--accent)]">
                    {item.en}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {item.lo} · <span className="opacity-75">{item.cat}</span>
                  </div>
                </div>
                <button
                  className={`btn px-2.5 py-1 text-xs ${
                    known ? "border-[var(--ok)] text-[var(--ok)]" : ""
                  }`}
                  onClick={() => toggleKnown(item.en)}
                >
                  <Check className="h-3.5 w-3.5" />
                  {known ? "ຮູ້ແລ້ວ" : "ໝາຍວ່າຮູ້"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
