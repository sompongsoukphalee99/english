import { Hono } from "hono";
import {
  createEmptyProgress,
  normalizeProgress,
  saveInkSchema,
  syncProgressSchema,
} from "@english/shared";
import { db } from "../db/client.js";
import { requireAuth, type AuthEnv } from "../middleware/auth.js";
import { generateId } from "../services/password.js";
import { mergeProgress } from "../services/sync.js";

export const progressRoutes = new Hono<AuthEnv>();

progressRoutes.use("*", requireAuth);

progressRoutes.get("/", (c) => {
  const user = c.get("user");
  const row = db
    .prepare("SELECT data_json, version, updated_at FROM user_progress WHERE user_id = ?")
    .get(user.id) as { data_json: string; version: number; updated_at: number } | undefined;

  if (!row) {
    const empty = createEmptyProgress();
    const now = Date.now();
    db.prepare(
      "INSERT INTO user_progress (user_id, data_json, version, updated_at) VALUES (?, ?, 1, ?)"
    ).run(user.id, JSON.stringify(empty), now);
    return c.json({ ok: true, data: { progress: empty, version: 1, updatedAt: now } });
  }

  let parsed = createEmptyProgress();
  try {
    parsed = normalizeProgress(JSON.parse(row.data_json));
  } catch {
    parsed = createEmptyProgress();
  }

  return c.json({
    ok: true,
    data: {
      progress: parsed,
      version: row.version,
      updatedAt: row.updated_at,
    },
  });
});

progressRoutes.post("/sync", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = syncProgressSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "ຂໍ້ມູນ Sync ບໍ່ຖືກຕ້ອງ" } },
      400
    );
  }

  const clientProgress = normalizeProgress(parsed.data.progress);
  const row = db
    .prepare("SELECT data_json, version FROM user_progress WHERE user_id = ?")
    .get(user.id) as { data_json: string; version: number } | undefined;

  const serverProgress = row
    ? normalizeProgress(JSON.parse(row.data_json))
    : createEmptyProgress();

  const merged = mergeProgress(serverProgress, clientProgress);
  const nextVersion = (row?.version ?? 0) + 1;
  const now = Date.now();

  db.prepare(
    `INSERT INTO user_progress (user_id, data_json, version, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       data_json = excluded.data_json,
       version = excluded.version,
       updated_at = excluded.updated_at`
  ).run(user.id, JSON.stringify(merged), nextVersion, now);

  return c.json({
    ok: true,
    data: {
      progress: merged,
      version: nextVersion,
      updatedAt: now,
    },
  });
});

progressRoutes.get("/ink/:word", (c) => {
  const user = c.get("user");
  const word = decodeURIComponent(c.req.param("word"));
  const row = db
    .prepare(
      "SELECT ink_json, score, updated_at FROM handwriting_strokes WHERE user_id = ? AND word_key = ?"
    )
    .get(user.id, word) as { ink_json: string; score: number; updated_at: number } | undefined;

  if (!row) {
    return c.json({ ok: true, data: { ink: null, score: 0, updatedAt: 0 } });
  }

  return c.json({
    ok: true,
    data: {
      ink: JSON.parse(row.ink_json),
      score: row.score,
      updatedAt: row.updated_at,
    },
  });
});

progressRoutes.put("/ink/:word", async (c) => {
  const user = c.get("user");
  const word = decodeURIComponent(c.req.param("word")).slice(0, 80);
  const body = await c.req.json().catch(() => null);
  const parsed = saveInkSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "ຂໍ້ມູນລາຍມືບໍ່ຖືກຕ້ອງ" } },
      400
    );
  }

  const now = Date.now();
  db.prepare(
    `INSERT INTO handwriting_strokes (id, user_id, word_key, ink_json, score, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, word_key) DO UPDATE SET
       ink_json = excluded.ink_json,
       score = MAX(handwriting_strokes.score, excluded.score),
       updated_at = excluded.updated_at`
  ).run(generateId(), user.id, word, JSON.stringify(parsed.data.ink), parsed.data.score, now);

  return c.json({ ok: true, data: { saved: true, updatedAt: now } });
});
