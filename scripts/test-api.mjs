import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 3456;
const TMP_DB = path.resolve(process.cwd(), "server", "data", "test-smoke.db");
if (fs.existsSync(TMP_DB)) fs.unlinkSync(TMP_DB);

const serverProc = spawn("node", ["dist/index.js"], {
  cwd: path.resolve(process.cwd(), "server"),
  env: { ...process.env, PORT: String(PORT), DB_PATH: TMP_DB },
  stdio: ["ignore", "pipe", "pipe"],
});

serverProc.stdout.on("data", (d) => process.stdout.write(`[server] ${d}`));
serverProc.stderr.on("data", (d) => process.stderr.write(`[server:err] ${d}`));

const BASE = `http://127.0.0.1:${PORT}`;

async function waitForHealth() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch {
      // wait
    }
    await new Promise((res) => setTimeout(res, 200));
  }
  throw new Error("Server failed to start in time");
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`);
}

try {
  await waitForHealth();
  console.log("1. Health check OK");

  // Register with Email
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "sompong@example.com", displayName: "Sompong", password: "password123" }),
  });
  const regJson = await regRes.json();
  assert(regRes.status === 201 && regJson.ok && regJson.data.user.email === "sompong@example.com", `Register failed: ${JSON.stringify(regJson)}`);
  const cookie = regRes.headers.get("set-cookie")?.split(";")[0];
  assert(Boolean(cookie), "Missing session cookie");
  console.log("2. Email Register & Session Cookie OK");

  // Email OTP request & verify
  const otpReq = await (await fetch(`${BASE}/api/auth/otp/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "otp_user@example.com" }),
  })).json();
  assert(otpReq.ok && otpReq.data.devCode, `OTP request failed: ${JSON.stringify(otpReq)}`);
  const otpVerify = await (await fetch(`${BASE}/api/auth/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "otp_user@example.com", code: otpReq.data.devCode }),
  })).json();
  assert(otpVerify.ok && otpVerify.data.user.email === "otp_user@example.com", `OTP verify failed: ${JSON.stringify(otpVerify)}`);
  console.log("2b. Email OTP Passwordless Login OK");

  // Sync progress
  const syncRes = await fetch(`${BASE}/api/progress/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({
      progress: {
        known: { hello: 1, rice: 1 },
        best: { quiz_greet: 9 },
        code: { best: 180, runs: [], done: { "go:0": 1 } },
      },
    }),
  });
  const syncJson = await syncRes.json();
  assert(syncJson.ok && syncJson.data.progress.known.hello === 1, "Sync failed");
  assert(syncJson.data.progress.code.done["go:0"] === 1, "Go code progress not persisted");
  console.log("3. Progress Sync & SQLite Persistence OK");

  // Save & Load Ink
  const inkPut = await fetch(`${BASE}/api/progress/ink/hello`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ ink: [[[0.1, 0.2], [0.3, 0.4]]], score: 88 }),
  });
  assert((await inkPut.json()).ok, "Ink save failed");
  const inkGet = await (await fetch(`${BASE}/api/progress/ink/hello`, { headers: { Cookie: cookie } })).json();
  assert(inkGet.ok && inkGet.data.score === 88, "Ink load failed");
  console.log("4. Handwriting Ink Store OK");

  // Static frontend served
  const htmlRes = await fetch(`${BASE}/`);
  const htmlText = await htmlRes.text();
  assert(htmlRes.ok && htmlText.includes("ຝຶກພາສາອັງກິດ"), "Static frontend not served");
  console.log("5. Production Static Frontend Serving OK");

  console.log("ALL SMOKE TESTS PASSED!");
} finally {
  serverProc.kill();
  setTimeout(() => {
    for (const suffix of ["", "-wal", "-shm"]) {
      const f = `${TMP_DB}${suffix}`;
      if (fs.existsSync(f)) {
        try {
          fs.unlinkSync(f);
        } catch {
          // ignore
        }
      }
    }
  }, 300);
}
