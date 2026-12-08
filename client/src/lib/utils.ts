import type { ProgressData } from "@english/shared";
import type { CourseUnit } from "../data";

export const DAILY_GOAL = 20;
export const BOX_MS = [0, 10 * 60_000, 86_400_000, 3 * 86_400_000, 7 * 86_400_000, 21 * 86_400_000];
export const BOX_LABELS = [
  "",
  "ທວນໃນ 10 ນາທີ",
  "ທວນມື້ອື່ນ",
  "ທວນໃນ 3 ມື້",
  "ທວນໃນ 1 ອາທິດ",
  "ຈື່ແໜ້ນແລ້ວ",
];

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function dayBeforeKey(key: string): string {
  const [y, m, day] = key.split("-").map(Number);
  const d = new Date(y, m - 1, day);
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function formatTimeMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${pad2(sec)}`;
}

export function formatDateTime(ms: number): string {
  const d = new Date(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function shuffled<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeEnglish(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getStreakNow(prog: ProgressData): number {
  if (!prog.streakDay) return 0;
  const k = todayKey();
  if (prog.streakDay === k || prog.streakDay === dayBeforeKey(k)) {
    return prog.streak ?? 0;
  }
  return 0;
}

export function getDueSrsWords(prog: ProgressData): string[] {
  const now = Date.now();
  return Object.entries(prog.srs)
    .filter(([, entry]) => entry.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([word]) => word);
}

export function isUnitDone(unit: CourseUnit, prog: ProgressData): boolean {
  if (prog.done[unit.id]) return true;
  if (!unit.rule) return false;
  switch (unit.rule.type) {
    case "best":
      return (prog.best[unit.rule.key] ?? 0) >= unit.rule.min;
    case "known":
      return Object.keys(prog.known).length >= unit.rule.min;
    case "written":
      return Object.keys(prog.written).length >= unit.rule.min;
    case "spoke":
      return (prog.spoke ?? 0) >= unit.rule.min;
    case "codeDone":
      return Object.keys(prog.code.done).length >= unit.rule.min;
    default:
      return false;
  }
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TEENS = [
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function underThousand(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} hundred`);
    n %= 100;
  }
  if (n >= 20) {
    const t = TENS[Math.floor(n / 10)];
    const o = n % 10;
    parts.push(o ? `${t}-${ONES[o]}` : t);
  } else if (n >= 10) {
    parts.push(TEENS[n - 10]);
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

export function numberToEnglish(n: number): string {
  if (n === 0) return "zero";
  if (n === 1_000_000) return "one million";
  const parts: string[] = [];
  if (n >= 1000) {
    parts.push(`${underThousand(Math.floor(n / 1000))} thousand`);
    n %= 1000;
  }
  if (n > 0) parts.push(underThousand(n));
  return parts.join(" ");
}
