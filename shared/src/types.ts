export type ViewId =
  | "course"
  | "write"
  | "type"
  | "num"
  | "code"
  | "build"
  | "speak"
  | "dict"
  | "find"
  | "cards"
  | "spell"
  | "quiz"
  | "review"
  | "phonic"
  | "read"
  | "grammar"
  | "exam"
  | "dialogue"
  | "verbs"
  | "placement"
  | "tutor"
  | "match";

export interface SrsEntry {
  box: number;
  due: number;
  wrong: number;
  ok: number;
}

export interface WrittenEntry {
  t: number;
  s: number;
  n: number;
  ink?: number[][][];
}

export interface ActivityLogEntry {
  t: number;
  s: string;
  big?: number;
}

export interface TypingRun {
  t: number;
  wpm: number;
  acc: number;
  m: string;
}

export interface CodeRun {
  t: number;
  cpm: number;
  acc: number;
  l: string;
  n: string;
}

export interface ProgressData {
  known: Record<string, number>;
  best: Record<string, number>;
  done: Record<string, number>;
  log: ActivityLogEntry[];
  srs: Record<string, SrsEntry>;
  written: Record<string, WrittenEntry>;
  exam: Record<string, number>;
  type: {
    best: number;
    bestAcc: number;
    runs: TypingRun[];
    chars: number;
  };
  code: {
    best: number;
    runs: CodeRun[];
    done: Record<string, number>;
  };
  days: Record<string, number>;
  streak?: number;
  streakDay?: string;
  lastHit?: string;
  best_streak?: number;
  spoke?: number;
  name?: string;
}

export interface UserPublic {
  id: string;
  username: string;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
  createdAt: number;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface SyncResponseData {
  progress: ProgressData;
  version: number;
  updatedAt: number;
}

export function createEmptyProgress(): ProgressData {
  return {
    known: {},
    best: {},
    done: {},
    log: [],
    srs: {},
    written: {},
    exam: {},
    type: { best: 0, bestAcc: 0, runs: [], chars: 0 },
    code: { best: 0, runs: [], done: {} },
    days: {},
    streak: 0,
    best_streak: 0,
    spoke: 0,
  };
}

/**
 * Normalizes any partial or legacy progress object into a valid ProgressData shape.
 */
export function normalizeProgress(raw: unknown): ProgressData {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;

  if (r.known && typeof r.known === "object") base.known = r.known as Record<string, number>;
  if (r.best && typeof r.best === "object") base.best = r.best as Record<string, number>;
  if (r.done && typeof r.done === "object") base.done = r.done as Record<string, number>;
  if (Array.isArray(r.log)) base.log = r.log as ActivityLogEntry[];
  if (r.srs && typeof r.srs === "object") base.srs = r.srs as Record<string, SrsEntry>;
  if (r.written && typeof r.written === "object") base.written = r.written as Record<string, WrittenEntry>;
  if (r.exam && typeof r.exam === "object") base.exam = r.exam as Record<string, number>;
  if (r.days && typeof r.days === "object") base.days = r.days as Record<string, number>;

  if (r.type && typeof r.type === "object") {
    const t = r.type as Record<string, unknown>;
    base.type = {
      best: typeof t.best === "number" ? t.best : 0,
      bestAcc: typeof t.bestAcc === "number" ? t.bestAcc : 0,
      runs: Array.isArray(t.runs) ? (t.runs as TypingRun[]) : [],
      chars: typeof t.chars === "number" ? t.chars : 0,
    };
  }

  if (r.code && typeof r.code === "object") {
    const c = r.code as Record<string, unknown>;
    base.code = {
      best: typeof c.best === "number" ? c.best : 0,
      runs: Array.isArray(c.runs) ? (c.runs as CodeRun[]) : [],
      done: c.done && typeof c.done === "object" ? (c.done as Record<string, number>) : {},
    };
  }

  if (typeof r.streak === "number") base.streak = r.streak;
  if (typeof r.streakDay === "string") base.streakDay = r.streakDay;
  if (typeof r.lastHit === "string") base.lastHit = r.lastHit;
  if (typeof r.best_streak === "number") base.best_streak = r.best_streak;
  if (typeof r.spoke === "number") base.spoke = r.spoke;
  if (typeof r.name === "string") base.name = r.name;

  return base;
}
