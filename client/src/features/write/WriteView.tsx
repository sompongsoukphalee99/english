import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  History,
  Trash2,
  Undo2,
  Volume2,
} from "lucide-react";
import { CategoryBar } from "../../components/CategoryBar";
import { SETS, VOCAB, type SetItem } from "../../data";
import { useApp } from "../../hooks/useAppContext";
import { loadLocalInk } from "../../lib/db";

interface Stroke {
  points: [number, number][];
  color: string;
  size: number;
  erase: boolean;
}

const PEN_COLORS = [
  { id: "#1B4F9C", label: "ສີຟ້າ" },
  { id: "#16202C", label: "ສີດຳ" },
  { id: "#C23B2E", label: "ສີແດງ" },
  { id: "#1F7A4D", label: "ສີຂຽວ" },
];

const NIB_SIZES = [2, 4, 8];

function getItemText(item: SetItem): string {
  return typeof item === "string" ? item : item.t;
}

function getItemHint(item: SetItem): string {
  return typeof item === "string" ? "" : item.h;
}

export function WriteView() {
  const { writeSet, setWriteSet, cat, progress, speak, saveWritten, record } = useApp();
  const [idx, setIdx] = useState(0);
  const [style, setStyle] = useState<"print" | "cursive">("print");
  const [customText, setCustomText] = useState("Hello");
  const [penColor, setPenColor] = useState(PEN_COLORS[0].id);
  const [nibSize, setNibSize] = useState(4);
  const [erasing, setErasing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [oldInk, setOldInk] = useState<number[][][] | null>(null);
  const [showOldInk, setShowOldInk] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<Stroke | null>(null);

  const isCustom = writeSet === "custom";
  const isWordByCat = writeSet === "word";
  const activeItems = useMemo<SetItem[]>(() => {
    if (isWordByCat) {
      const vocabItems = VOCAB[cat]?.items ?? VOCAB.greet?.items ?? [];
      if (vocabItems.length > 0) {
        return vocabItems.map((w) => ({ t: w.en, h: w.lo }));
      }
    }
    const setItems = SETS[writeSet]?.items;
    if (setItems && setItems.length > 0) return setItems;
    return SETS.upper.items;
  }, [isWordByCat, cat, writeSet]);

  useEffect(() => {
    setIdx(0);
  }, [writeSet, cat]);

  const safeIdx = activeItems.length > 0 ? idx % activeItems.length : 0;
  const currentItem: SetItem = isCustom ? customText || "A" : activeItems[safeIdx] ?? "A";
  const word = getItemText(currentItem);
  const hint = getItemHint(currentItem);

  const redraw = useCallback(
    (strokeList: Stroke[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Draw ruled notebook lines
      const midY = h * 0.5;
      const topY = h * 0.22;
      const baseY = h * 0.72;
      ctx.strokeStyle = "rgba(134, 168, 210, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(w, topY);
      ctx.moveTo(0, baseY);
      ctx.lineTo(w, baseY);
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw ghost guide text
      const fontFamily =
        style === "cursive"
          ? '"Dancing Script", cursive'
          : '"Andika", "Plus Jakarta Sans", sans-serif';
      const fontSize = Math.min(130, Math.max(46, Math.floor((w * 0.72) / Math.max(1, word.length * 0.55))));
      ctx.font = `${fontSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "rgba(134, 168, 210, 0.30)";
      ctx.fillText(word, w / 2, baseY);

      // Draw previous saved ink if toggled
      if (showOldInk && oldInk) {
        ctx.strokeStyle = "rgba(31, 138, 82, 0.35)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (const s of oldInk) {
          if (s.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(s[0][0] * w, s[0][1] * h);
          for (let i = 1; i < s.length; i++) {
            ctx.lineTo(s[i][0] * w, s[i][1] * h);
          }
          ctx.stroke();
        }
      }

      // Draw active user strokes
      for (const s of strokeList) {
        if (s.points.length < 2) continue;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = s.erase ? s.size * 3.5 : s.size;
        ctx.strokeStyle = s.erase ? "rgba(255,255,255,0.9)" : s.color;
        ctx.beginPath();
        ctx.moveTo(s.points[0][0], s.points[0][1]);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i][0], s.points[i][1]);
        }
        ctx.stroke();
        ctx.restore();
      }
    },
    [word, style, showOldInk, oldInk]
  );

  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  useEffect(() => {
    setStrokes([]);
    setScore(null);
    let active = true;
    loadLocalInk(word).then((loaded) => {
      if (active) setOldInk(loaded);
    });
    return () => {
      active = false;
    };
  }, [word]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = e.currentTarget.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    const stroke: Stroke = { points: [pt], color: penColor, size: nibSize, erase: erasing };
    drawingRef.current = stroke;
    setStrokes((prev) => [...prev, stroke]);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const pt = getPoint(e);
    drawingRef.current.points.push(pt);
    redraw([...strokes]);
  }

  function onPointerUp() {
    drawingRef.current = null;
  }

  function checkHandwriting() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const nonErase = strokes.filter((s) => !s.erase && s.points.length >= 2);
    if (!nonErase.length) {
      setScore(0);
      return;
    }

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // Compare user ink pixels against rendered guide text on offscreen canvases
    const refCanvas = document.createElement("canvas");
    refCanvas.width = w;
    refCanvas.height = h;
    const rctx = refCanvas.getContext("2d");
    const usrCanvas = document.createElement("canvas");
    usrCanvas.width = w;
    usrCanvas.height = h;
    const uctx = usrCanvas.getContext("2d");
    if (!rctx || !uctx) return;

    const baseY = h * 0.72;
    const fontFamily =
      style === "cursive"
        ? '"Dancing Script", cursive'
        : '"Andika", "Plus Jakarta Sans", sans-serif';
    const fontSize = Math.min(130, Math.max(46, Math.floor((w * 0.72) / Math.max(1, word.length * 0.55))));
    rctx.font = `${fontSize}px ${fontFamily}`;
    rctx.textAlign = "center";
    rctx.textBaseline = "alphabetic";
    rctx.lineWidth = 14;
    rctx.strokeStyle = "#000";
    rctx.fillStyle = "#000";
    rctx.fillText(word, w / 2, baseY);
    rctx.strokeText(word, w / 2, baseY);

    uctx.lineCap = "round";
    uctx.lineJoin = "round";
    uctx.strokeStyle = "#000";
    for (const s of nonErase) {
      uctx.lineWidth = Math.max(10, s.size * 2.5);
      uctx.beginPath();
      uctx.moveTo(s.points[0][0], s.points[0][1]);
      for (let i = 1; i < s.points.length; i++) uctx.lineTo(s.points[i][0], s.points[i][1]);
      uctx.stroke();
    }

    const rData = rctx.getImageData(0, 0, w, h).data;
    const uData = uctx.getImageData(0, 0, w, h).data;
    let refPx = 0;
    let usrPx = 0;
    let hitPx = 0;
    for (let i = 3; i < rData.length; i += 16) {
      const rOn = rData[i] > 40;
      const uOn = uData[i] > 40;
      if (rOn) refPx++;
      if (uOn) usrPx++;
      if (rOn && uOn) hitPx++;
    }
    const recall = refPx ? hitPx / refPx : 0;
    const precision = usrPx ? hitPx / usrPx : 0;
    const f1 = recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0;
    const pct = Math.min(100, Math.round(f1 * 125));
    setScore(pct);

    const normalizedStrokes = nonErase.map((s) =>
      s.points.map(([x, y]) => [Number((x / w).toFixed(4)), Number((y / h).toFixed(4))])
    );
    saveWritten(word, pct, normalizedStrokes);
    record(`write_${writeSet}`, pct, `ຝຶກຂຽນ "${word}" ໄດ້ ${pct}%`, 1);
    speak(word);
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Set Selector */}
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(SETS)
          .filter(([k]) => k !== "custom")
          .map(([k, s]) => (
            <button
              key={k}
              className="chip"
              aria-pressed={writeSet === k}
              onClick={() => {
                setWriteSet(k);
                setIdx(0);
              }}
            >
              {s.label}
            </button>
          ))}
        <button
          className="chip"
          aria-pressed={isCustom}
          onClick={() => setWriteSet("custom")}
        >
          ພິມຄຳເອງ
        </button>
      </div>

      {/* Vocabulary Category Bar when "ຄຳສັບຕາມໝວດ" is selected */}
      {isWordByCat && <CategoryBar />}

      {/* Style & Custom Input */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          className="chip"
          aria-pressed={style === "print"}
          onClick={() => setStyle("print")}
        >
          ແບບພິມ
        </button>
        <button
          className="chip"
          aria-pressed={style === "cursive"}
          onClick={() => setStyle("cursive")}
        >
          ແບບຂຽນຕິດ
        </button>
        {isCustom && (
          <input
            className="input-field min-w-[180px] flex-1"
            placeholder="ພິມຄຳທີ່ຢາກຝຶກຂຽນ..."
            maxLength={32}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
          />
        )}
      </div>

      {/* Word Navigation Bar */}
      <div className="card flex items-center gap-3 p-3.5">
        <button
          className="btn"
          disabled={isCustom || activeItems.length <= 1}
          onClick={() => setIdx((i) => (i - 1 + activeItems.length) % activeItems.length)}
        >
          <ChevronLeft className="h-4 w-4" />
          ກ່ອນ
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div
            className={`text-2xl font-bold text-[var(--accent)] sm:text-3xl ${
              style === "cursive" ? "font-cursive" : "font-print"
            }`}
          >
            {word}
          </div>
          {hint && <div className="text-xs text-[var(--muted)]">{hint}</div>}
        </div>
        <button className="btn" onClick={() => speak(word)} aria-label="ຟັງສຽງ">
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
        </button>
        {!isCustom && (
          <span className="hidden text-xs text-[var(--muted)] tabular-nums sm:inline">
            {safeIdx + 1} / {activeItems.length}
          </span>
        )}
        <button
          className="btn"
          disabled={isCustom || activeItems.length <= 1}
          onClick={() => setIdx((i) => (i + 1) % activeItems.length)}
        >
          ຕໍ່ໄປ
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Drawing Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c.id}
              title={c.label}
              className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                !erasing && penColor === c.id ? "border-[var(--fg)] scale-110" : "border-[var(--edge)]"
              }`}
              style={{ backgroundColor: c.id }}
              onClick={() => {
                setPenColor(c.id);
                setErasing(false);
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          {NIB_SIZES.map((sz) => (
            <button
              key={sz}
              className="btn px-2.5 py-1.5 text-xs"
              aria-pressed={!erasing && nibSize === sz}
              onClick={() => {
                setNibSize(sz);
                setErasing(false);
              }}
            >
              {sz}px
            </button>
          ))}
        </div>

        <button
          className={`btn text-xs ${erasing ? "border-[var(--accent)] text-[var(--accent)]" : ""}`}
          onClick={() => setErasing((v) => !v)}
        >
          <Eraser className="h-3.5 w-3.5" />
          ຢາງລຶບ
        </button>
        <button
          className="btn text-xs"
          onClick={() => setStrokes((s) => s.slice(0, -1))}
          disabled={!strokes.length}
        >
          <Undo2 className="h-3.5 w-3.5" />
          ຍ້ອນຄືນ
        </button>
        <button
          className="btn text-xs"
          onClick={() => {
            setStrokes([]);
            setScore(null);
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
          ລ້າງ
        </button>
        {oldInk && (
          <button
            className="btn text-xs"
            aria-pressed={showOldInk}
            onClick={() => setShowOldInk((v) => !v)}
          >
            <History className="h-3.5 w-3.5" />
            ລາຍມືເກົ່າ
          </button>
        )}
        <button className="btn btn-primary ml-auto text-xs" onClick={checkHandwriting}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          ກວດຄຳຕອບ
        </button>
      </div>

      {/* Notebook Canvas */}
      <div className="card relative overflow-hidden p-2">
        <canvas
          ref={canvasRef}
          className="h-[240px] w-full cursor-crosshair touch-none sm:h-[280px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      {score !== null && (
        <div className="card flex flex-col gap-1.5 p-4">
          <div className="text-base font-bold text-[var(--accent)] tabular-nums">
            ຄວາມຄ້າຍຄືຕົວແບບ: {score}%
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--accent-soft)]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${score}%`,
                backgroundColor: score >= 70 ? "var(--ok)" : score >= 40 ? "var(--mid)" : "var(--bad)",
              }}
            />
          </div>
          <div className="text-xs text-[var(--muted)]">
            {score >= 70
              ? "ດີຫຼາຍ! ຂຽນໄດ້ກົງຕາມເສັ້ນຕົວແບບ ແລະ ບັນທຶກລາຍມືໄວ້ແລ້ວ."
              : "ລອງຂຽນທັບຕາມຕົວແບບຈາງໆ ຊ້າໆ ອີກເທື່ອ."}
          </div>
        </div>
      )}

      {/* Written count */}
      <div className="text-xs text-[var(--muted)] tabular-nums">
        ເຄີຍຝຶກຂຽນແລ້ວທັງໝົດ {Object.keys(progress.written).length} ຄຳ
      </div>
    </div>
  );
}
