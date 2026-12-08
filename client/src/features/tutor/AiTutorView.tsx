import React, { useState } from "react";
import { Mic, Send, Sparkles, Trash2, Volume2 } from "lucide-react";
import { useApp } from "../../hooks/useAppContext";
import { api } from "../../lib/api";
import { createSpeechRecognition } from "../../lib/speech";

type TutorMode = "chat" | "grammar" | "translate";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

const STARTERS: Record<TutorMode, string[]> = {
  chat: [
    "Hi! Let's practice ordering coffee in English.",
    "Can we practice a job interview for a software developer?",
    "Tell me a short story and ask me a question.",
  ],
  grammar: [
    "Yesterday I go to market with my friend and buy many fruit.",
    "She don't like coffee because it make her can't sleep.",
    "If I have more time, I will travel to Japan.",
  ],
  translate: [
    "ຂ້ອຍຢາກເລື່ອນການປະຊຸມໄປວັນສຸກໜ້າ 10 ໂມງເຊົ້າໄດ້ບໍ?",
    "ຂອບໃຈຫຼາຍໆສຳລັບຄຳແນະນຳ ຂ້ອຍຈະປັບປຸງໃຫ້ດີຂຶ້ນ.",
  ],
};

export function AiTutorView() {
  const { progress, speak, record } = useApp();
  const [mode, setMode] = useState<TutorMode>("chat");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Hello! I'm your English AI Tutor. ສະບາຍດີ! ເລືອກໂໝດດ້ານເທິງ ແລ້ວພິມ ຫຼື ກົດໄມເພື່ອຝຶກສົນທະນາ, ກວດໄວຍາກອນ ຫຼື ແປປະໂຫຍກໄດ້ເລີຍ.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);

  async function sendMessage(textToSend?: string) {
    const text = (textToSend ?? input).trim();
    if (!text || busy) return;

    const nextMessages: ChatMsg[] = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);

    const res = await api.aiChat({
      message: text,
      mode,
      history: nextMessages.slice(-8),
    });

    setBusy(false);
    if (res.ok) {
      setMessages((prev) => [...prev, { role: "assistant", text: res.data.reply }]);
      const count = (progress.best.ai_chat ?? 0) + 1;
      record("ai_chat", count, `ຝຶກກັບ AI Tutor (${mode})`, 1);
    } else {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `ຂໍອະໄພ: ${res.error.message}` },
      ]);
    }
  }

  function handleVoice() {
    const sr = createSpeechRecognition();
    if (!sr || listening) return;
    setListening(true);
    sr.lang = "en-US";
    sr.interimResults = false;
    sr.maxAlternatives = 1;
    sr.onresult = (ev) => {
      const spoken = ev.results[0]?.[0]?.transcript;
      if (spoken) setInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };
    sr.onend = () => setListening(false);
    sr.onerror = () => setListening(false);
    try {
      sr.start();
    } catch {
      setListening(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage();
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="card flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--accent)]" />
          <div>
            <h2 className="text-base font-bold">AI Tutor (Gemini API)</h2>
            <p className="text-xs text-[var(--muted)]">
              ຝຶກສົນທະນາອິດສະຫຼະ, ກວດແກ້ໄວຍາກອນ ແລະ ແປປະໂຫຍກພ້ອມຄຳອະທິບາຍພາສາລາວ
            </p>
          </div>
        </div>
        <button
          className="btn text-xs"
          onClick={() => setMessages(messages.slice(0, 1))}
          disabled={messages.length <= 1}
        >
          <Trash2 className="h-3.5 w-3.5" />
          ລ້າງແຊັດ
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-1.5">
        <button className="chip" aria-pressed={mode === "chat"} onClick={() => setMode("chat")}>
          ສົນທະນາອິດສະຫຼະ
        </button>
        <button
          className="chip"
          aria-pressed={mode === "grammar"}
          onClick={() => setMode("grammar")}
        >
          ກວດແກ້ໄວຍາກອນ
        </button>
        <button
          className="chip"
          aria-pressed={mode === "translate"}
          onClick={() => setMode("translate")}
        >
          ແປ & ອະທິບາຍ (ລາວ ↔ ອັງກິດ)
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {STARTERS[mode].map((prompt) => (
          <button
            key={prompt}
            className="rounded-lg border border-[var(--edge)] bg-[var(--paper)] px-2.5 py-1.5 text-left text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)] cursor-pointer"
            onClick={() => void sendMessage(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="card flex min-h-[300px] max-h-[460px] flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, idx) => {
          const isUser = m.role === "user";
          return (
            <div key={idx} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl border px-3.5 py-2.5 text-sm whitespace-pre-wrap ${
                  isUser
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--paper)]"
                    : "border-[var(--edge)] bg-[var(--bg)] text-[var(--fg)]"
                }`}
              >
                <div>{m.text}</div>
                {!isUser && (
                  <button
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    onClick={() => speak(m.text.split("\n")[0])}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    ຟັງສຽງ
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {busy && (
          <div className="text-xs text-[var(--muted)] animate-pulse">AI Tutor ກຳລັງຄິດ...</div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <button
          type="button"
          className="btn px-3"
          onClick={handleVoice}
          title="ເວົ້າໃສ່ໄມ"
          aria-label="ເວົ້າໃສ່ໄມ"
        >
          <Mic className={`h-4 w-4 ${listening ? "text-[var(--bad)] animate-pulse" : ""}`} />
        </button>
        <input
          className="input-field flex-1"
          placeholder={
            mode === "grammar"
              ? "ພິມປະໂຫຍກພາສາອັງກິດທີ່ຢາກໃຫ້ກວດໄວຍາກອນ..."
              : mode === "translate"
              ? "ພິມປະໂຫຍກລາວ ຫຼື ອັງກິດທີ່ຢາກແປ..."
              : "ພິມຂໍ້ຄວາມພາສາອັງກິດເພື່ອລົມກັບ AI..."
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
          <Send className="h-4 w-4" />
          ສົ່ງ
        </button>
      </form>
    </div>
  );
}
