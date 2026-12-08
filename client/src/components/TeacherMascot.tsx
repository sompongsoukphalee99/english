import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, RefreshCw, Volume2 } from "lucide-react";
import type { ViewId } from "@english/shared";
import { useApp } from "../hooks/useAppContext";

type Mood = "idle" | "happy" | "celebrate";

interface TeacherTip {
  lo: string;
  en: string;
}

const VIEW_TIPS: Record<ViewId, TeacherTip[]> = {
  course: [
    { lo: "ສະບາຍດີ! ຄູຊື່ ລີໂອ. ຮຽນຕາມລຳດັບແຕ່ລະດັບ 1 ໃຫ້ຈົບທຸກບົດ ແລ້ວສອບຜ່ານ 8/10 ເພື່ອປົດລັອກລະດັບຕໍ່ໄປເດີ້!", en: "Welcome! Let's learn step by step together." },
    { lo: "ຖ້າເຈົ້າມີພື້ນຖານຢູ່ແລ້ວ ກົດ 'ວັດລະດັບ CEFR' ເພື່ອສອບຂ້າມໄປລະດັບທີ່ເໝາະສົມໄດ້ເລີຍ.", en: "Take the placement test to find your level." },
  ],
  placement: [
    { lo: "ບໍ່ຕ້ອງກັງວົນເດີ້! ຕອບຕາມຄວາມເຂົ້າໃຈຕົວຈິງ 15 ຂໍ້ ຄູຈະຊ່ວຍປະເມີນລະດັບ CEFR ໃຫ້.", en: "Just do your best on the placement test!" },
  ],
  write: [
    { lo: "ຂຽນຊ້າໆ ຕາມເສັ້ນຕົວແບບຈາງໆ ກ່ອນ ແລ້ວກົດ 'ກວດຄຳຕອບ' ເພື່ອເບິ່ງຄະແນນຄວາມກົງເດີ້.", en: "Trace slowly along the guide lines." },
    { lo: "ລອງສະຫຼັບລະຫວ່າງ 'ແບບພິມ' ແລະ 'ແບບຂຽນຕິດ' ເພື່ອຝຶກທັງສອງແບບ.", en: "Try both print and cursive styles!" },
  ],
  type: [
    { lo: "ວາງນິ້ວຊີ້ໄວ້ທີ່ປຸ່ມ F ແລະ J ສະເໝີ ແລ້ວເບິ່ງຄຳແນະນຳນິ້ວດ້ານລຸ່ມ — ຢ່າຟ້າວ ເອົາຖືກກ່ອນແລ້ວຄ່ອຍໄວ!", en: "Focus on accuracy first, speed will follow." },
  ],
  code: [
    { lo: "ຝຶກພິມໂຄ້ດຊ່ວຍໃຫ້ຈື່ສັນຍະລັກ { } ( ) ; := ໄດ້ໄວຂຶ້ນ! ລອງຝຶກພາສາ Go ແລະ JavaScript ເບິ່ງເດີ້.", en: "Coding practice builds muscle memory!" },
  ],
  dialogue: [
    { lo: "ລອງກົດ 'ຝຶກສວມບົດບາດ (B)' ເພື່ອປິດຄຳແປອັງກິດແລ້ວເວົ້າຕອບເອງ — ວິທີນີ້ຊ່ວຍໃຫ້ເວົ້າຄ່ອງໄວທີ່ສຸດ!", en: "Try roleplay mode and speak out loud!" },
  ],
  tutor: [
    { lo: "ຢາກລົມເລື່ອງຫຍັງພິມມາໄດ້ເລີຍ ຫຼື ໃຊ້ໂໝດ 'ກວດແກ້ໄວຍາກອນ' ເພື່ອໃຫ້ AI ຊ່ວຍແປງປະໂຫຍກໃຫ້ຖືກຕ້ອງ.", en: "Practice freely with your AI Tutor!" },
  ],
  match: [
    { lo: "ກົດຈັບຄູ່ຄຳອັງກິດກັບລາວໃຫ້ໄວພາຍໃນ 60 ວິນາທີ! ຖືກຕິດກັນຫຼາຍຄູ່ຈະໄດ້ໂບນັດ Combo & XP ເພີ່ມ!", en: "Match pairs fast to build a big combo!" },
  ],
  cards: [
    { lo: "ເບິ່ງຄຳອັງກິດແລ້ວລອງຄິດຄຳແປໃນໃຈກ່ອນກົດປີ້ນບັດ! ຄຳໃດຈື່ໄດ້ແລ້ວໃຫ້ກົດ 'ໝາຍວ່າຮູ້ແລ້ວ'.", en: "Recall the meaning before flipping the card." },
  ],
  verbs: [
    { lo: "ກິລິຍາ 3 ຊ່ອງສຳຄັນຫຼາຍສຳລັບອະດີດ (V2) ແລະ Present Perfect (V3). ກົດຟັງສຽງແລ້ວໄປທົດສອບກັນ!", en: "Irregular verbs are key for past and perfect tenses." },
  ],
  spell: [
    { lo: "ຟັງສຽງອ່ານແລ້ວລອງສະກົດເອງ — ຖ້າຜິດລະບົບຈະຈົດໄວ້ໃຫ້ທວນຄືນໃນໜ້າ 'ທວນຄືນ' ອັດຕະໂນມັດ.", en: "Listen carefully and spell each word." },
  ],
  quiz: [
    { lo: "ລະວັງຫົວໃຈ 3 ດວງເດີ້! ຕອບຖືກຕິດກັນເພື່ອເກັບ Combo ແລະ ຜ່ານເກນ 8/10 ຮັບໂບນັດ XP!", en: "Keep your hearts safe and aim for a streak!" },
  ],
  review: [
    { lo: "ການທວນຄືນຕາມເວລາ (SRS) ຊ່ວຍໃຫ້ສະໝອງຈື່ຄຳສັບໄດ້ຕະຫຼອດໄປ — ເຂົ້າມາທວນມື້ລະ 5 ນາທີກໍພໍ!", en: "Daily spaced repetition locks words into memory." },
  ],
  phonic: [
    { lo: "ກົດທີ່ບັດເພື່ອຟັງສຽງແຕ່ລະໂຕ ແລ້ວໄປແທັບ 'ຝຶກຫູ' ເພື່ອທົດສອບແຍກສຽງທີ່ໃກ້ຄຽງກັນ.", en: "Listen to each sound and train your ear!" },
  ],
  build: [
    { lo: "ພາສາອັງກິດລຽງຕາມລຳດັບ ປະທານ → ກິລິຍາ → ກຳມະ. ອ່ານບົດຮຽນ 7 ບົດກ່ອນແລ້ວໄປລຽງຄຳເລີຍ!", en: "Subject, verb, object — you got this!" },
  ],
  grammar: [
    { lo: "ອ່ານກົດສັ້ນໆ, ກົດຟັງຕົວຢ່າງ ແລ້ວກົດ 'ເລີ່ມແບບຝຶກ' ເພື່ອທົດສອບຄວາມເຂົ້າໃຈທັນທີ.", en: "Read the rule, listen, then try the drill!" },
  ],
  read: [
    { lo: "ກົດທີ່ແຕ່ລະແຖວເພື່ອຟັງສຽງອ່ານຊັດໆ ແລ້ວລອງກົດ 'ເຊື່ອງຄຳແປ' ເພື່ອຝຶກອ່ານພາສາອັງກິດລ້ວນໆ.", en: "Tap any sentence to hear it read aloud." },
  ],
  num: [
    { lo: "ສັງເກດການໃຊ້ຂີດ (-) ເຊັ່ນ twenty-five ແລະ ຄຳວ່າ hundred / thousand ບໍ່ຕື່ມ s ເດີ້!", en: "Practice numbers from one to one million!" },
  ],
  speak: [
    { lo: "ອ່ານອອກສຽງໃຫ້ຊັດເຈນ ໂດຍສະເພາະສຽງທ້າຍຄຳ (ເຊັ່ນ -s, -t, -d, -k) ແລ້ວໄມຈະຟັງອອກໄດ້ແມ່ນຍຳ!", en: "Speak clearly and pronounce the ending sounds." },
  ],
  dict: [
    { lo: "ຖ້າຟັງບໍ່ທັນ ກົດປຸ່ມ 'ຟັງຊ້າໆ' ໄດ້ເລີຍ! ການຂຽນຕາມຄຳບອກຊ່ວຍຝຶກທັງຫູ ແລະ ການສະກົດພ້ອມກັນ.", en: "Use slow playback anytime you need it." },
  ],
  find: [
    { lo: "ພິມຄຳລາວ ຫຼື ອັງກິດເພື່ອຄົ້ນຫາຄຳສັບທັງໝົດ 804 ຄຳ ພ້ອມຟັງສຽງອ່ານໄດ້ທັນທີ.", en: "Search all 804 vocabulary words instantly." },
  ],
  exam: [
    { lo: "ຕັ້ງສະມາທິໃຫ້ດີເດີ້! ຕອບໃຫ້ຖືກຢ່າງໜ້ອຍ 8/10 ຂໍ້ ເພື່ອສອບຜ່ານ ແລະ ປົດລັອກລະດັບຕໍ່ໄປ!", en: "You can do it! Score 8 out of 10 to pass." },
  ],
};

function TeacherAvatar({ mood }: { mood: Mood }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={`h-14 w-14 shrink-0 select-none ${mood === "celebrate" ? "animate-bounce" : ""}`}
      aria-hidden="true"
    >
      {/* Background badge */}
      <rect x="4" y="4" width="88" height="88" rx="16" fill="var(--accent-soft)" />

      {/* Owl Teacher Body */}
      <ellipse cx="48" cy="64" rx="26" ry="22" fill="#1B4F9C" />
      <ellipse cx="48" cy="68" rx="16" ry="14" fill="#DCE8F8" />

      {/* Tie */}
      <polygon points="48,54 44,62 48,72 52,62" fill="#E63946" />

      {/* Head */}
      <circle cx="48" cy="40" r="22" fill="#2563EB" />
      {/* Ears */}
      <polygon points="29,28 24,16 37,22" fill="#1B4F9C" />
      <polygon points="67,28 72,16 59,22" fill="#1B4F9C" />

      {/* Graduation / Teacher Cap */}
      <polygon points="48,9 24,18 48,26 72,18" fill="#1D1D1F" />
      <rect x="37" y="19" width="22" height="5" rx="2" fill="#1D1D1F" />
      <line x1="70" y1="19" x2="73" y2="30" stroke="#FF9F0A" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="73" cy="31" r="2.5" fill="#FF9F0A" />

      {/* Eyes + Glasses */}
      <circle cx="39" cy="40" r="7.5" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="2.2" />
      <circle cx="57" cy="40" r="7.5" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="2.2" />
      <line x1="46.5" y1="40" x2="49.5" y2="40" stroke="#1D1D1F" strokeWidth="2.2" />

      {mood === "idle" ? (
        <>
          <circle cx="40" cy="40" r="3" fill="#1D1D1F" />
          <circle cx="58" cy="40" r="3" fill="#1D1D1F" />
          <circle cx="41" cy="39" r="1" fill="#FFFFFF" />
          <circle cx="59" cy="39" r="1" fill="#FFFFFF" />
        </>
      ) : (
        <>
          {/* Happy smiling arcs */}
          <path d="M35 41 Q39 36 43 41" fill="none" stroke="#1D1D1F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M53 41 Q57 36 61 41" fill="none" stroke="#1D1D1F" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {/* Beak / Smile */}
      <polygon points="48,45 44,50 52,50" fill="#FF9F0A" />

      {/* Little Book / Wing */}
      <rect x="65" y="58" width="14" height="17" rx="2.5" fill="#30D158" stroke="#1D1D1F" strokeWidth="1.5" />
      <line x1="72" y1="58" x2="72" y2="75" stroke="#FFFFFF" strokeWidth="1.4" />
    </svg>
  );
}

const STORAGE_KEY = "lao-en-teacher-open";

export function TeacherMascot() {
  const { view, toast, confettiTrigger, speak } = useApp();
  const [open, setOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "0";
    } catch {
      return true;
    }
  });
  const [tipIdx, setTipIdx] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");

  const tips = VIEW_TIPS[view] ?? VIEW_TIPS.course;
  const tip = tips[tipIdx % tips.length];

  useEffect(() => {
    setTipIdx(0);
  }, [view]);

  useEffect(() => {
    if (!toast) return;
    setMood(toast.tone === "win" ? "celebrate" : "happy");
    const id = window.setTimeout(() => setMood("idle"), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (confettiTrigger <= 0) return;
    setMood("celebrate");
    const id = window.setTimeout(() => setMood("idle"), 2600);
    return () => window.clearTimeout(id);
  }, [confettiTrigger]);

  function toggleOpen() {
    setOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  if (!open) {
    return (
      <div className="flex justify-end">
        <button
          className="btn px-2.5 py-1 text-xs"
          onClick={toggleOpen}
          title="ເປີດຄູລີໂອອະທິບາຍບົດຮຽນ"
        >
          <span className="font-semibold text-[var(--accent)]">ຄູລີໂອ</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="card flex items-center gap-3 px-3.5 py-2.5">
      <TeacherAvatar mood={mood} />

      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center gap-2">
          <span className="text-xs font-bold text-[var(--accent)]">ຄູລີໂອ · ຄູສອນປະຈຳຕົວ</span>
          {mood !== "idle" && (
            <span className="animate-pop rounded bg-[var(--ok-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ok)]">
              {mood === "celebrate" ? "ເກັ່ງຫຼາຍ!" : "ດີຫຼາຍ!"}
            </span>
          )}
        </div>
        <p className="m-0 text-xs leading-relaxed text-[var(--fg)] sm:text-[13px]">{tip.lo}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          className="btn p-1.5"
          onClick={() => speak(tip.en)}
          title="ຟັງຄູເວົ້າໃຫ້ກຳລັງໃຈ"
          aria-label="ຟັງສຽງຄູ"
        >
          <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
        </button>
        {tips.length > 1 && (
          <button
            className="btn p-1.5"
            onClick={() => setTipIdx((i) => (i + 1) % tips.length)}
            title="ຄຳແນະນຳຕໍ່ໄປ"
            aria-label="ຄຳແນະນຳຕໍ່ໄປ"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          className="btn p-1.5"
          onClick={toggleOpen}
          title="ຫຍໍ້ຄູລີໂອ"
          aria-label="ຫຍໍ້ຄູລີໂອ"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
