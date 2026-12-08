import { type ProgressData, createEmptyProgress } from "@english/shared";

function mergeMaxRecord(
  a: Record<string, number>,
  b: Record<string, number>
): Record<string, number> {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = Math.max(out[k] ?? 0, v);
  }
  return out;
}

function mergeByTimestamp<T extends { t: number }>(a: T[], b: T[], limit: number): T[] {
  const map = new Map<number, T>();
  for (const item of a) map.set(item.t, item);
  for (const item of b) map.set(item.t, item);
  return Array.from(map.values())
    .sort((x, y) => y.t - x.t)
    .slice(0, limit);
}

/**
 * Conflict-free merge for offline-first progress synchronization.
 * Keeps highest scores, unions completed units/known words, and merges logs/runs by timestamp.
 */
export function mergeProgress(server: ProgressData, client: ProgressData): ProgressData {
  const out = createEmptyProgress();

  out.known = mergeMaxRecord(server.known, client.known);
  out.best = mergeMaxRecord(server.best, client.best);
  out.done = mergeMaxRecord(server.done, client.done);
  out.exam = mergeMaxRecord(server.exam, client.exam);
  out.days = mergeMaxRecord(server.days, client.days);

  // Merge SRS entries: keep the one with more total reviews or later due date
  out.srs = { ...server.srs };
  for (const [word, entry] of Object.entries(client.srs)) {
    const prev = out.srs[word];
    if (!prev) {
      out.srs[word] = entry;
    } else {
      const prevTotal = (prev.ok ?? 0) + (prev.wrong ?? 0);
      const nextTotal = (entry.ok ?? 0) + (entry.wrong ?? 0);
      out.srs[word] = nextTotal >= prevTotal || entry.due > prev.due ? entry : prev;
    }
  }

  // Merge written metadata (strip heavy ink arrays from main JSON blob)
  out.written = {};
  const allWrittenKeys = new Set([
    ...Object.keys(server.written),
    ...Object.keys(client.written),
  ]);
  for (const k of allWrittenKeys) {
    const sw = server.written[k];
    const cw = client.written[k];
    if (sw && cw) {
      out.written[k] = {
        t: Math.max(sw.t, cw.t),
        s: Math.max(sw.s, cw.s),
        n: Math.max(sw.n, cw.n),
      };
    } else if (sw) {
      out.written[k] = { t: sw.t, s: sw.s, n: sw.n };
    } else if (cw) {
      out.written[k] = { t: cw.t, s: cw.s, n: cw.n };
    }
  }

  out.type = {
    best: Math.max(server.type.best, client.type.best),
    bestAcc: Math.max(server.type.bestAcc, client.type.bestAcc),
    chars: Math.max(server.type.chars, client.type.chars),
    runs: mergeByTimestamp(server.type.runs, client.type.runs, 40),
  };

  out.code = {
    best: Math.max(server.code.best, client.code.best),
    done: mergeMaxRecord(server.code.done, client.code.done),
    runs: mergeByTimestamp(server.code.runs, client.code.runs, 40),
  };

  out.log = mergeByTimestamp(server.log, client.log, 60);
  out.spoke = Math.max(server.spoke ?? 0, client.spoke ?? 0);
  out.best_streak = Math.max(server.best_streak ?? 0, client.best_streak ?? 0);

  // Pick streak from the most recent streakDay
  if ((client.streakDay ?? "") >= (server.streakDay ?? "")) {
    out.streak = client.streak ?? server.streak ?? 0;
    out.streakDay = client.streakDay ?? server.streakDay;
    out.lastHit = client.lastHit ?? server.lastHit;
  } else {
    out.streak = server.streak ?? 0;
    out.streakDay = server.streakDay;
    out.lastHit = server.lastHit;
  }

  out.name = client.name || server.name;
  return out;
}
