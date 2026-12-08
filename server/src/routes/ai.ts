import { Hono } from "hono";
import { z } from "zod";

const aiChatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  mode: z.enum(["chat", "grammar", "translate"]).default("chat"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
});

const SYSTEM_PROMPTS: Record<"chat" | "grammar" | "translate", string> = {
  chat:
    "You are a friendly English tutor for Lao learners. Reply in natural, clear English (2-4 sentences), then add a short Lao (ພາສາລາວ) translation or gentle grammar correction if the user made a mistake. Encourage the user with a follow-up question.",
  grammar:
    "You are an English grammar checker for Lao learners. Analyze the user's English sentence. Provide: 1) Corrected English version, 2) Short explanation in Lao (ພາສາລາວ) of what was fixed and why, 3) One natural alternative.",
  translate:
    "You are a Lao-English translator and teacher. Translate the user's Lao or English text into natural everyday English (or Lao), and explain 1-2 key vocabulary/grammar points concisely in Lao.",
};

function offlineTutorFallback(message: string, mode: "chat" | "grammar" | "translate"): string {
  const hint =
    "\n\n(ໝາຍເຫດ: ຕອນນີ້ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ GEMINI_API_KEY ໃນໄຟລ໌ .env ຂອງ Server — ເມື່ອໃສ່ Key ແລ້ວ AI Tutor ຈະຕອບໂຕ້ ແລະ ກວດໄວຍາກອນດ້ວຍ Gemini 2.5 Flash ແບບເຕັມຮູບແບບ)";

  if (mode === "grammar") {
    const trimmed = message.trim();
    const fixedCap = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    const hasEndPunct = /[.!?]$/.test(fixedCap);
    const suggested = hasEndPunct ? fixedCap : `${fixedCap}.`;
    return `ປະໂຫຍກທີ່ກວດເບື້ອງຕົ້ນ: "${suggested}"\n• ກວດສອບຕົວພິມໃຫຍ່ຂຶ້ນຕົ້ນປະໂຫຍກ ແລະ ເຄື່ອງໝາຍຈ້ຳ (.) ທ້າຍປະໂຫຍກ.${hint}`;
  }
  if (mode === "translate") {
    return `ໄດ້ຮັບຂໍ້ຄວາມ: "${message}"\n• ຕັ້ງຄ່າ GEMINI_API_KEY ເພື່ອເປີດການແປ ແລະ ອະທິບາຍປະໂຫຍກແບບອັດຕະໂນມັດ.${hint}`;
  }
  return `That's great practice! You said: "${message}". Keep practicing a little bit every day — what would you like to talk about next?${hint}`;
}

export const aiRoutes = new Hono();

aiRoutes.post("/chat", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = aiChatSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "ກະລຸນາພິມຂໍ້ຄວາມກ່ອນສົ່ງ" } },
      400
    );
  }

  const { message, mode, history = [] } = parsed.data;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return c.json({
      ok: true,
      data: {
        reply: offlineTutorFallback(message, mode),
        provider: "offline-fallback",
      },
    });
  }

  try {
    const contents = [
      ...history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPTS[mode] }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 512 },
        }),
      }
    );

    if (!res.ok) {
      return c.json(
        { ok: false, error: { code: "AI_UPSTREAM_ERROR", message: `Gemini API ຕອບກັບຜິດພາດ (${res.status})` } },
        502
      );
    }

    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply =
      json.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() || "ຂໍອະໄພ AI ບໍ່ສາມາດສ້າງຄຳຕອບໄດ້ຕອນນີ້";

    return c.json({
      ok: true,
      data: { reply, provider: "gemini-2.5-flash" },
    });
  } catch {
    return c.json(
      { ok: false, error: { code: "AI_NETWORK_ERROR", message: "ບໍ່ສາມາດເຊື່ອມຕໍ່ Gemini API ໄດ້" } },
      502
    );
  }
});
