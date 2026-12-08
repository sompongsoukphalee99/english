import { useEffect, useMemo, useState } from "react";
import { Flame, Gamepad2, Play, RotateCcw, Timer, Trophy } from "lucide-react";
import { CategoryBar } from "../../components/CategoryBar";
import { VOCAB } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { shuffled } from "../../lib/utils";

interface CardTile {
  uid: string;
  pairId: string;
  text: string;
  side: "en" | "lo";
}

const ROUND_SECONDS = 60;
const PAIRS_PER_BOARD = 6;

function buildBoard(cat: string): CardTile[] {
  const src = VOCAB[cat]?.items ?? VOCAB.greet.items;
  const picked = shuffled(src).slice(0, PAIRS_PER_BOARD);
  const enTiles: CardTile[] = picked.map((w, i) => ({
    uid: `en-${i}-${w.en}`,
    pairId: w.en,
    text: w.en,
    side: "en",
  }));
  const loTiles: CardTile[] = picked.map((w, i) => ({
    uid: `lo-${i}-${w.en}`,
    pairId: w.en,
    text: w.lo,
    side: "lo",
  }));
  return shuffled([...enTiles, ...loTiles]);
}

export function MatchGameView() {
  const { cat, progress, speak, record, playCorrect, playWrong, awardXp, celebrate } = useApp();
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [board, setBoard] = useState<CardTile[]>(() => buildBoard(cat));
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<CardTile | null>(null);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);

  const highScore = progress.best.match_high ?? 0;

  useEffect(() => {
    setPhase("idle");
    setBoard(buildBoard(cat));
    setMatched({});
    setSelected(null);
  }, [cat]);

  useEffect(() => {
    if (phase !== "playing") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          setPhase("done");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "done" && score > 0) {
      record("match_high", score, `ເກມຈັບຄູ່ຄຳສັບ ${VOCAB[cat]?.label ?? cat}: ${score} ຄະແນນ`, 2);
      if (score >= highScore && score >= 60) {
        celebrate();
        awardXp(60, "ສະຖິຕິໃໝ່!", "win");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const remainingPairs = useMemo(
    () => PAIRS_PER_BOARD - Object.keys(matched).length,
    [matched]
  );

  function startGame() {
    setPhase("playing");
    setSecondsLeft(ROUND_SECONDS);
    setBoard(buildBoard(cat));
    setMatched({});
    setSelected(null);
    setWrongPair(null);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
  }

  function handleTileClick(tile: CardTile) {
    if (phase !== "playing" || matched[tile.pairId] || wrongPair) return;
    if (tile.side === "en") speak(tile.text);

    if (!selected) {
      setSelected(tile);
      return;
    }

    if (selected.uid === tile.uid) {
      setSelected(null);
      return;
    }

    if (selected.side === tile.side) {
      setSelected(tile);
      return;
    }

    if (selected.pairId === tile.pairId) {
      const nextCombo = combo + 1;
      const pts = 10 + Math.min(nextCombo - 1, 5) * 5;
      const nextMatched = { ...matched, [tile.pairId]: true };
      setMatched(nextMatched);
      setSelected(null);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setScore((s) => s + pts);
      playCorrect(nextCombo);
      awardXp(pts, nextCombo >= 3 ? `${nextCombo}x Combo!` : undefined, nextCombo >= 3 ? "combo" : "xp");

      if (Object.keys(nextMatched).length >= PAIRS_PER_BOARD) {
        setTimeout(() => {
          setBoard(buildBoard(cat));
          setMatched({});
        }, 280);
      }
    } else {
      playWrong();
      setCombo(0);
      setWrongPair([selected.uid, tile.uid]);
      setSelected(null);
      setTimeout(() => setWrongPair(null), 360);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <CategoryBar />

      {/* Game HUD */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card flex items-center gap-2.5 p-3">
          <Timer className={`h-5 w-5 ${secondsLeft <= 10 && phase === "playing" ? "text-[var(--bad)] animate-pulse" : "text-[var(--accent)]"}`} />
          <div>
            <div className="text-xl font-bold tabular-nums">{secondsLeft}s</div>
            <div className="text-[11px] text-[var(--muted)]">ເວລາທີ່ເຫຼືອ</div>
          </div>
        </div>
        <div className="card flex items-center gap-2.5 p-3">
          <Gamepad2 className="h-5 w-5 text-[var(--accent)]" />
          <div>
            <div className="text-xl font-bold text-[var(--accent)] tabular-nums">{score}</div>
            <div className="text-[11px] text-[var(--muted)]">ຄະແນນ</div>
          </div>
        </div>
        <div className="card flex items-center gap-2.5 p-3">
          <Flame className="h-5 w-5 text-[var(--mid)]" />
          <div>
            <div className="text-xl font-bold text-[var(--mid)] tabular-nums">{combo}x</div>
            <div className="text-[11px] text-[var(--muted)]">Combo</div>
          </div>
        </div>
        <div className="card flex items-center gap-2.5 p-3">
          <Trophy className="h-5 w-5 text-[var(--ok)]" />
          <div>
            <div className="text-xl font-bold text-[var(--ok)] tabular-nums">{Math.max(highScore, score)}</div>
            <div className="text-[11px] text-[var(--muted)]">ສະຖິຕິສູງສຸດ</div>
          </div>
        </div>
      </div>

      {phase === "idle" && (
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <Gamepad2 className="h-10 w-10 text-[var(--accent)]" />
          <h2 className="text-lg font-bold">ເກມຈັບຄູ່ຄຳສັບ 60 ວິນາທີ</h2>
          <p className="max-w-md text-xs text-[var(--muted)]">
            ກົດຈັບຄູ່ຄຳພາສາອັງກິດກັບຄຳແປພາສາລາວໃຫ້ໄວທີ່ສຸດ! ຕອບຖືກຕິດກັນໄດ້ໂບນັດ Combo & XP ເພີ່ມ.
          </p>
          <button className="btn btn-primary" onClick={startGame}>
            <Play className="h-4 w-4" />
            ເລີ່ມຫຼິ້ນເລີຍ
          </button>
        </div>
      )}

      {phase === "playing" && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>ກົດຄຳອັງກິດ ແລ້ວກົດຄຳແປພາສາລາວທີ່ກົງກັນ</span>
            <span className="tabular-nums">ເຫຼືອ {remainingPairs} ຄູ່ໃນກະດານນີ້</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {board.map((tile) => {
              const isMatched = Boolean(matched[tile.pairId]);
              const isSelected = selected?.uid === tile.uid;
              const isWrong = wrongPair?.includes(tile.uid);

              return (
                <button
                  key={tile.uid}
                  disabled={isMatched}
                  onClick={() => handleTileClick(tile)}
                  className={`card flex min-h-[74px] cursor-pointer items-center justify-center p-3 text-center transition-all active:scale-95 ${
                    tile.side === "en" ? "font-print text-base font-bold" : "text-sm font-medium"
                  } ${
                    isMatched
                      ? "pointer-events-none scale-95 border-[var(--ok)] bg-[var(--ok-soft)] opacity-25"
                      : isWrong
                      ? "animate-shake border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]"
                      : isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-sm"
                      : "hover:border-[var(--accent)]"
                  }`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === "done" && (
        <div className="card animate-pop flex flex-col items-center gap-3 p-8 text-center">
          <Trophy className="h-11 w-11 text-[var(--mid)]" />
          <div className="text-3xl font-bold text-[var(--accent)] tabular-nums">{score} ຄະແນນ</div>
          <p className="text-xs text-[var(--muted)]">
            ໝົດເວລາ! Combo ສູງສຸດ {bestCombo}x · ສະຖິຕິສູງສຸດ {Math.max(highScore, score)} ຄະແນນ
          </p>
          <button className="btn btn-primary" onClick={startGame}>
            <RotateCcw className="h-4 w-4" />
            ຫຼິ້ນອີກຮອບ
          </button>
        </div>
      )}
    </div>
  );
}
