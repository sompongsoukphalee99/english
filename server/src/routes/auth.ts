import crypto from "node:crypto";
import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import {
  createEmptyProgress,
  loginSchema,
  registerSchema,
  requestOtpSchema,
  updateProfileSchema,
  verifyOtpSchema,
} from "@english/shared";
import { db } from "../db/client.js";
import { requireAuth, SESSION_COOKIE, type AuthEnv } from "../middleware/auth.js";
import { sendOtpEmail } from "../services/mailer.js";
import {
  generateId,
  generateToken,
  hashPassword,
  verifyPassword,
} from "../services/password.js";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const authRoutes = new Hono<AuthEnv>();

function issueSession(userId: string): { token: string; expiresAt: number } {
  const token = generateToken();
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt
  );
  return { token, expiresAt };
}

function setSessionCookie(c: Parameters<typeof setCookie>[0], token: string) {
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: process.env.NODE_ENV === "production",
  });
}

function makeUniqueUsername(email: string): string {
  const base = email.split("@")[0].replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 20) || "learner";
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}_${suffix}`;
}

function gravatarUrl(email: string): string {
  const hash = crypto.createHash("md5").update(email.trim().toLowerCase()).digest("hex");
  return `https://www.gravatar.com/avatar/${hash}?d=404&s=160`;
}

authRoutes.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ",
        },
      },
      400
    );
  }

  const { email, password } = parsed.data;
  const displayName = parsed.data.displayName || email.split("@")[0];

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email) as { id: string } | undefined;

  if (existing) {
    return c.json(
      { ok: false, error: { code: "EMAIL_TAKEN", message: "ອີເມວນີ້ໄດ້ສະໝັກບັນຊີແລ້ວ ກະລຸນາເຂົ້າສູ່ລະບົບ" } },
      409
    );
  }

  const id = generateId();
  const username = makeUniqueUsername(email);
  const avatarUrl = gravatarUrl(email);
  const now = Date.now();
  const passwordHash = hashPassword(password);

  db.prepare(
    "INSERT INTO users (id, username, email, display_name, avatar_url, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, username, email, displayName, avatarUrl, passwordHash, now);

  db.prepare(
    "INSERT INTO user_progress (user_id, data_json, version, updated_at) VALUES (?, ?, 1, ?)"
  ).run(id, JSON.stringify(createEmptyProgress()), now);

  const { token } = issueSession(id);
  setSessionCookie(c, token);

  return c.json(
    {
      ok: true,
      data: { user: { id, username, email, displayName, avatarUrl, createdAt: now } },
    },
    201
  );
});

authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "ກະລຸນາປ້ອນອີເມວ ແລະ ລະຫັດຜ່ານ" } },
      400
    );
  }

  const { email, password } = parsed.data;
  const user = db
    .prepare(
      "SELECT id, username, email, display_name, avatar_url, password_hash, created_at FROM users WHERE email = ? OR username = ?"
    )
    .get(email, email) as
    | {
        id: string;
        username: string;
        email: string | null;
        display_name: string;
        avatar_url: string | null;
        password_hash: string;
        created_at: number;
      }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    return c.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ" } },
      401
    );
  }

  const { token } = issueSession(user.id);
  setSessionCookie(c, token);

  return c.json({
    ok: true,
    data: {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url ?? (user.email ? gravatarUrl(user.email) : null),
        createdAt: user.created_at,
      },
    },
  });
});

authRoutes.post("/otp/request", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = requestOtpSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ",
        },
      },
      400
    );
  }

  const { email } = parsed.data;
  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashPassword(code);
  const expiresAt = Date.now() + OTP_TTL_MS;

  db.prepare(
    `INSERT INTO email_otps (email, code_hash, expires_at, attempts)
     VALUES (?, ?, ?, 0)
     ON CONFLICT(email) DO UPDATE SET
       code_hash = excluded.code_hash,
       expires_at = excluded.expires_at,
       attempts = 0`
  ).run(email, codeHash, expiresAt);

  try {
    const result = await sendOtpEmail(email, code);
    return c.json({
      ok: true,
      data: {
        sent: true,
        provider: result.provider,
        devCode: result.devCode,
      },
    });
  } catch {
    return c.json(
      { ok: false, error: { code: "MAIL_ERROR", message: "ບໍ່ສາມາດສົ່ງອີເມວໄດ້ ກະລຸນາກວດຄ່າ RESEND_API_KEY" } },
      502
    );
  }
});

authRoutes.post("/otp/verify", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "ລະຫັດ OTP ບໍ່ຖືກຕ້ອງ",
        },
      },
      400
    );
  }

  const { email, code, displayName } = parsed.data;
  const otpRow = db
    .prepare("SELECT code_hash, expires_at, attempts FROM email_otps WHERE email = ?")
    .get(email) as { code_hash: string; expires_at: number; attempts: number } | undefined;

  if (!otpRow || otpRow.expires_at < Date.now()) {
    return c.json(
      { ok: false, error: { code: "OTP_EXPIRED", message: "ລະຫັດ OTP ໝົດອາຍຸແລ້ວ ກະລຸນາຂໍລະຫັດໃໝ່" } },
      400
    );
  }

  if (otpRow.attempts >= 5) {
    db.prepare("DELETE FROM email_otps WHERE email = ?").run(email);
    return c.json(
      { ok: false, error: { code: "OTP_LOCKED", message: "ປ້ອນຜິດຫຼາຍຄັ້ງ ກະລຸນາຂໍລະຫັດໃໝ່" } },
      429
    );
  }

  if (!verifyPassword(code, otpRow.code_hash)) {
    db.prepare("UPDATE email_otps SET attempts = attempts + 1 WHERE email = ?").run(email);
    return c.json(
      { ok: false, error: { code: "OTP_INVALID", message: "ລະຫັດ OTP ບໍ່ຖືກຕ້ອງ" } },
      401
    );
  }

  db.prepare("DELETE FROM email_otps WHERE email = ?").run(email);

  let user = db
    .prepare("SELECT id, username, email, display_name, avatar_url, created_at FROM users WHERE email = ?")
    .get(email) as
    | {
        id: string;
        username: string;
        email: string;
        display_name: string;
        avatar_url: string | null;
        created_at: number;
      }
    | undefined;

  if (!user) {
    const id = generateId();
    const username = makeUniqueUsername(email);
    const name = displayName || email.split("@")[0];
    const avatarUrl = gravatarUrl(email);
    const now = Date.now();
    const randomPassHash = hashPassword(generateToken());

    db.prepare(
      "INSERT INTO users (id, username, email, display_name, avatar_url, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(id, username, email, name, avatarUrl, randomPassHash, now);

    db.prepare(
      "INSERT INTO user_progress (user_id, data_json, version, updated_at) VALUES (?, ?, 1, ?)"
    ).run(id, JSON.stringify(createEmptyProgress()), now);

    user = { id, username, email, display_name: name, avatar_url: avatarUrl, created_at: now };
  }

  const { token } = issueSession(user.id);
  setSessionCookie(c, token);

  return c.json({
    ok: true,
    data: {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url ?? gravatarUrl(user.email),
        createdAt: user.created_at,
      },
    },
  });
});

authRoutes.post("/logout", requireAuth, (c) => {
  const token = c.get("sessionToken");
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
  return c.json({ ok: true, data: { loggedOut: true } });
});

authRoutes.get("/me", requireAuth, (c) => {
  return c.json({ ok: true, data: { user: c.get("user") } });
});

authRoutes.patch("/profile", requireAuth, async (c) => {
  const current = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "ຂໍ້ມູນໂປຣໄຟລ໌ບໍ່ຖືກຕ້ອງ",
        },
      },
      400
    );
  }

  const nextDisplayName = parsed.data.displayName ?? current.displayName;
  const nextAvatarUrl =
    parsed.data.avatarUrl === undefined
      ? current.avatarUrl
      : parsed.data.avatarUrl || null;

  db.prepare("UPDATE users SET display_name = ?, avatar_url = ? WHERE id = ?").run(
    nextDisplayName,
    nextAvatarUrl,
    current.id
  );

  return c.json({
    ok: true,
    data: {
      user: {
        ...current,
        displayName: nextDisplayName,
        avatarUrl: nextAvatarUrl,
      },
    },
  });
});

/* ---------------- Google OAuth 2.0 ---------------- */
const OAUTH_STATE_COOKIE = "lao_en_oauth_state";

function getGoogleConfig(reqUrl: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  const origin = process.env.APP_URL?.trim() || new URL(reqUrl).origin;
  const redirectUri = `${origin.replace(/\/$/, "")}/api/auth/google/callback`;
  return { clientId, clientSecret, redirectUri, configured: Boolean(clientId && clientSecret) };
}

authRoutes.get("/google/status", (c) => {
  const cfg = getGoogleConfig(c.req.url);
  return c.json({
    ok: true,
    data: { configured: cfg.configured, redirectUri: cfg.redirectUri },
  });
});

authRoutes.get("/google", (c) => {
  const cfg = getGoogleConfig(c.req.url);
  if (!cfg.configured) {
    return c.redirect("/?google_auth=not_configured");
  }

  const state = generateToken();
  setCookie(c, OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 600,
    secure: process.env.NODE_ENV === "production",
  });

  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  return c.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

authRoutes.get("/google/callback", async (c) => {
  const cfg = getGoogleConfig(c.req.url);
  if (!cfg.configured) {
    return c.redirect("/?google_auth=not_configured");
  }

  const code = c.req.query("code");
  const state = c.req.query("state");
  const savedState = c.req.header("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${OAUTH_STATE_COOKIE}=`))
    ?.slice(OAUTH_STATE_COOKIE.length + 1);

  deleteCookie(c, OAUTH_STATE_COOKIE, { path: "/" });

  if (!code || !state || !savedState || state !== savedState) {
    return c.redirect("/?google_auth=error");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) return c.redirect("/?google_auth=error");
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) return c.redirect("/?google_auth=error");

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!profileRes.ok) return c.redirect("/?google_auth=error");

    const profile = (await profileRes.json()) as { email?: string; name?: string; picture?: string };
    const email = profile.email?.trim().toLowerCase();
    if (!email) return c.redirect("/?google_auth=error");

    let user = db
      .prepare("SELECT id, avatar_url FROM users WHERE email = ?")
      .get(email) as { id: string; avatar_url: string | null } | undefined;

    if (!user) {
      const id = generateId();
      const username = makeUniqueUsername(email);
      const displayName = (profile.name || email.split("@")[0]).slice(0, 40);
      const avatarUrl = profile.picture || gravatarUrl(email);
      const now = Date.now();
      const randomPassHash = hashPassword(generateToken());

      db.prepare(
        "INSERT INTO users (id, username, email, display_name, avatar_url, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(id, username, email, displayName, avatarUrl, randomPassHash, now);

      db.prepare(
        "INSERT INTO user_progress (user_id, data_json, version, updated_at) VALUES (?, ?, 1, ?)"
      ).run(id, JSON.stringify(createEmptyProgress()), now);

      user = { id, avatar_url: avatarUrl };
    } else if (profile.picture && (!user.avatar_url || user.avatar_url.includes("gravatar.com"))) {
      db.prepare("UPDATE users SET avatar_url = ? WHERE id = ?").run(profile.picture, user.id);
    }

    const { token } = issueSession(user.id);
    setSessionCookie(c, token);
    return c.redirect("/?google_auth=ok");
  } catch {
    return c.redirect("/?google_auth=error");
  }
});
