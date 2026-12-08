import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import type { UserPublic } from "@english/shared";
import { db } from "../db/client.js";

export interface AuthEnv {
  Variables: {
    user: UserPublic;
    sessionToken: string;
  };
}

export const SESSION_COOKIE = "lao_en_session";

export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) {
    return c.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນ" } },
      401
    );
  }

  const row = db
    .prepare(
      `SELECT u.id, u.username, u.email, u.display_name, u.avatar_url, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: string;
        username: string;
        email: string | null;
        display_name: string;
        avatar_url: string | null;
        created_at: number;
        expires_at: number;
      }
    | undefined;

  if (!row || row.expires_at < Date.now()) {
    if (row) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    }
    return c.json(
      { ok: false, error: { code: "SESSION_EXPIRED", message: "ເຊສຊັນໝົດອາຍຸແລ້ວ ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່" } },
      401
    );
  }

  c.set("user", {
    id: row.id,
    username: row.username,
    email: row.email ?? null,
    displayName: row.display_name,
    avatarUrl: row.avatar_url ?? null,
    createdAt: row.created_at,
  });
  c.set("sessionToken", token);
  await next();
});
