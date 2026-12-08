import fs from "node:fs";
import path from "node:path";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { runMigrations } from "./db/client.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { aiRoutes } from "./routes/ai.js";
import { authRoutes } from "./routes/auth.js";
import { progressRoutes } from "./routes/progress.js";

// Load .env from project root or server directory if present (without overriding existing env)
for (const envPath of [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "..", ".env"),
]) {
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (k && !(k in process.env)) process.env[k] = v;
    }
  }
}

runMigrations();

export const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: (origin) => origin || "http://localhost:5173",
    credentials: true,
  })
);

app.get("/api/health", (c) => {
  return c.json({ ok: true, data: { status: "healthy", time: Date.now() } });
});

app.use("/api/auth/login", rateLimit({ windowMs: 60_000, max: 15, keyPrefix: "login" }));
app.use("/api/auth/register", rateLimit({ windowMs: 60_000, max: 10, keyPrefix: "register" }));
app.use("/api/auth/otp/*", rateLimit({ windowMs: 60_000, max: 10, keyPrefix: "otp" }));
app.use("/api/ai/*", rateLimit({ windowMs: 60_000, max: 20, keyPrefix: "ai" }));

app.route("/api/auth", authRoutes);
app.route("/api/progress", progressRoutes);
app.route("/api/ai", aiRoutes);

// Serve built client static files in production
const CLIENT_DIST = path.resolve(process.cwd(), "..", "client", "dist");
if (fs.existsSync(CLIENT_DIST)) {
  // Prevent stale HTML or Service Worker caching across deploys
  app.use("/*", async (c, next) => {
    await next();
    const p = c.req.path;
    if (p === "/" || p === "/index.html" || p === "/sw.js") {
      c.header("Cache-Control", "no-cache, no-store, must-revalidate");
    } else if (p.startsWith("/assets/")) {
      c.header("Cache-Control", "public, max-age=31536000, immutable");
    }
  });
  app.use("/*", serveStatic({ root: path.relative(process.cwd(), CLIENT_DIST) }));
  app.get("*", (c) => {
    // Never return HTML for missing API endpoints or hashed asset bundles
    if (c.req.path.startsWith("/api/") || c.req.path.startsWith("/assets/")) {
      return c.notFound();
    }
    const html = fs.readFileSync(path.join(CLIENT_DIST, "index.html"), "utf8");
    c.header("Cache-Control", "no-cache, no-store, must-revalidate");
    return c.html(html);
  });
}

const PORT = Number(process.env.PORT) || 3001;

serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`Lao-English API server listening on http://localhost:${info.port}`);
});
