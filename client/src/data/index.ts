import vocabRaw from "./vocab.json";
import setsRaw from "./sets.json";
import courseRaw from "./course.json";
import phonicsRaw from "./phonics.json";
import storiesRaw from "./stories.json";
import grammarRaw from "./grammar.json";
import builderRaw from "./builder.json";
import codeLessonsRaw from "./codeLessons.json";
import typingRaw from "./typing.json";
import type { ViewId } from "@english/shared";
import { EXTRA_GRAMMAR_TOPICS } from "./grammarExtra";
import { EXTRA_STORIES } from "./storiesExtra";
import { EXTRA_VOCAB } from "./vocabExtra";

export * from "./dialogues";
export * from "./verbs";
export * from "./placement";

export interface VocabItem {
  en: string;
  lo: string;
}

export interface VocabCategory {
  label: string;
  items: VocabItem[];
}

export type SetItem = string | { t: string; h: string };

export interface WriteSet {
  label: string;
  items: SetItem[];
}

export type CourseRule =
  | { type: "best"; key: string; min: number }
  | { type: "known"; min: number }
  | { type: "written"; min: number }
  | { type: "spoke"; min: number }
  | { type: "codeDone"; min: number }
  | null;

export interface CourseUnit {
  id: string;
  t: string;
  h: string;
  go: { v: ViewId; cat?: string; set?: string };
  manual: boolean;
  rule: CourseRule;
}

export interface CourseLevel {
  title: string;
  desc: string;
  units: CourseUnit[];
}

export interface CodeItem {
  t: string;
  c: string;
  x: string[];
}

export interface CodeLanguage {
  label: string;
  items: CodeItem[];
}

export interface StoryQuestion {
  q: string;
  o: string[];
  a: string;
}

export interface StoryItem {
  id: string;
  t: string;
  lv: number;
  s: [string, string][];
  q: StoryQuestion[];
}

export interface GrammarDrill {
  q: string;
  o: string[];
  a: string;
  why?: string;
}

export interface GrammarTopic {
  id: string;
  t: string;
  builder?: number;
  rule?: string;
  ex?: { en: string; lo: string }[];
  drill?: GrammarDrill[];
}

export interface BuilderStep {
  t: string;
  n: string;
  g?: [string, string][];
  m?: string;
  mn?: string;
  e: [string, string][];
}

const EXTRA_COURSE_LEVELS: CourseLevel[] = [
  {
    title: "ລະດັບ 8 · ສົນທະນາຊີວິດຈິງ & ໄວຍາກອນ A2",
    desc: "ຝຶກສົນທະນາ Roleplay ຕາມສະຖານະການ, ໄວຍາກອນລະດັບກາງ ແລະ ກິລິຍາ 3 ຊ່ອງ",
    units: [
      {
        id: "dlg-daily",
        t: "ສົນທະນາ: ແນະນຳຕົວ, ຮ້ານກາເຟ, ຊື້ເຄື່ອງ & ຖາມທາງ",
        h: "ຝຶກອ່ານ ແລະ ສວມບົດບາດໃນໂໝດ ບົດສົນທະນາ ໃຫ້ຄົບ 3 ສະຖານະການ",
        go: { v: "dialogue" },
        manual: false,
        rule: { type: "best", key: "dialogue_done", min: 3 },
      },
      {
        id: "v-irreg",
        t: "ກິລິຍາ 3 ຊ່ອງ (V1–V2–V3)",
        h: "ທົດສອບກິລິຍາ 3 ຊ່ອງໃຫ້ໄດ້ 8/10 ຂຶ້ນໄປ",
        go: { v: "verbs" },
        manual: false,
        rule: { type: "best", key: "verbs_drill", min: 8 },
      },
      {
        id: "g-cont",
        t: "Present Continuous (is/am/are + V-ing)",
        h: "ເຮັດແບບຝຶກໄວຍາກອນໃຫ້ໄດ້ 3/4 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_pres_cont", min: 3 },
      },
      {
        id: "g-future",
        t: "Future (will / going to)",
        h: "ເຮັດແບບຝຶກໄວຍາກອນໃຫ້ໄດ້ 3/4 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_future", min: 3 },
      },
      {
        id: "g-modals",
        t: "Modal Verbs (can / could / should / must)",
        h: "ເຮັດແບບຝຶກໄວຍາກອນໃຫ້ໄດ້ 3/4 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_modals", min: 3 },
      },
      {
        id: "g-perf",
        t: "Present Perfect (have/has + V3) & ການປຽບທຽບ",
        h: "ເຮັດແບບຝຶກໄວຍາກອນໃຫ້ໄດ້ 3/4 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_pres_perf", min: 3 },
      },
    ],
  },
  {
    title: "ລະດັບ 9 · ພາສາອັງກິດການເຮັດວຽກ & ອ່ານລະດັບ B1",
    desc: "ຄຳສັບອອບຟິດ, ການເງິນ, ອີເມວ, Phrasal Verbs, ສຳພາດວຽກ ແລະ ບົດອ່ານລະດັບ 4–5",
    units: [
      {
        id: "q-office",
        t: "ຄຳສັບການເຮັດວຽກ & ອອບຟິດ",
        h: "ຖາມ-ຕອບ ໝວດການເຮັດວຽກ ໃຫ້ໄດ້ 8/10",
        go: { v: "quiz", cat: "office" },
        manual: false,
        rule: { type: "best", key: "quiz_office", min: 8 },
      },
      {
        id: "q-finance",
        t: "ຄຳສັບການເງິນ & ທະນາຄານ",
        h: "ຖາມ-ຕອບ ໝວດການເງິນ ໃຫ້ໄດ້ 8/10",
        go: { v: "quiz", cat: "finance" },
        manual: false,
        rule: { type: "best", key: "quiz_finance", min: 8 },
      },
      {
        id: "q-comm",
        t: "ຄຳສັບການສື່ສານ & ອີເມວ",
        h: "ຖາມ-ຕອບ ໝວດອີເມວ ໃຫ້ໄດ້ 8/10",
        go: { v: "quiz", cat: "comm" },
        manual: false,
        rule: { type: "best", key: "quiz_comm", min: 8 },
      },
      {
        id: "q-phrasal",
        t: "Phrasal Verbs ປະຈຳວັນ",
        h: "ຖາມ-ຕອບ ໝວດ Phrasal Verbs ໃຫ້ໄດ້ 8/10",
        go: { v: "quiz", cat: "phrasal" },
        manual: false,
        rule: { type: "best", key: "quiz_phrasal", min: 8 },
      },
      {
        id: "dlg-work",
        t: "ສົນທະນາ: ນັດໝາຍ, ສຳພາດວຽກ & ປະຊຸມ IT",
        h: "ຝຶກສົນທະນາໃນໂໝດ ບົດສົນທະນາ ໃຫ້ຄົບ 6 ສະຖານະການ",
        go: { v: "dialogue" },
        manual: false,
        rule: { type: "best", key: "dialogue_done", min: 6 },
      },
      {
        id: "r-b1",
        t: "ບົດອ່ານລະດັບ 4–5 (ອີເມວວຽກ & ສຳພາດ)",
        h: "ອ່ານບົດ A Work Email ແລ້ວຕອບຄຳຖາມໃຫ້ໄດ້ 2/3 ຂຶ້ນໄປ",
        go: { v: "read" },
        manual: false,
        rule: { type: "best", key: "read_p9", min: 2 },
      },
    ],
  },
  {
    title: "ລະດັບ 10 · ພາສາອັງກິດມືອາຊີບ (B2)",
    desc: "Passive Voice, Conditionals Type 2–3, Reported Speech, Relative Clauses, ສຳນວນ Idioms & AI Tutor",
    units: [
      {
        id: "g-passive",
        t: "Passive Voice (be + V3)",
        h: "ເຮັດແບບຝຶກໄວຍາກອນ Passive Voice ໃຫ້ໄດ້ 3/4 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_passive", min: 3 },
      },
      {
        id: "g-cond23",
        t: "Conditionals Type 2 & 3 (If ແບບສົມມຸດ)",
        h: "ເຮັດແບບຝຶກ Conditionals ໃຫ້ໄດ້ 2/3 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_cond23", min: 2 },
      },
      {
        id: "g-reported",
        t: "Reported Speech & Relative Clauses",
        h: "ເຮັດແບບຝຶກ Relative Clauses ໃຫ້ໄດ້ 2/3 ຂຶ້ນໄປ",
        go: { v: "grammar" },
        manual: false,
        rule: { type: "best", key: "gram_relative", min: 2 },
      },
      {
        id: "q-idioms",
        t: "ສຳນວນທຸລະກິດ & Idioms (B2)",
        h: "ຖາມ-ຕອບ ໝວດ B2 · ສຳນວນ & ທຸລະກິດ ໃຫ້ໄດ້ 8/10",
        go: { v: "quiz", cat: "idioms" },
        manual: false,
        rule: { type: "best", key: "quiz_idioms", min: 8 },
      },
      {
        id: "r-b2",
        t: "ບົດອ່ານ B2 (Remote Work Policy)",
        h: "ອ່ານບົດ Remote Work Policy (B2) ແລ້ວຕອບຄຳຖາມໃຫ້ໄດ້ 2/2",
        go: { v: "read" },
        manual: false,
        rule: { type: "best", key: "read_p15", min: 2 },
      },
      {
        id: "ai-practice",
        t: "ຝຶກສົນທະນາ & ກວດໄວຍາກອນກັບ AI Tutor",
        h: "ສົ່ງຂໍ້ຄວາມຝຶກສົນທະນາ ຫຼື ກວດໄວຍາກອນກັບ AI Tutor ຢ່າງໜ້ອຍ 3 ຄັ້ງ",
        go: { v: "tutor" },
        manual: false,
        rule: { type: "best", key: "ai_chat", min: 3 },
      },
    ],
  },
];

export const VOCAB: Record<string, VocabCategory> = {
  ...(vocabRaw as Record<string, VocabCategory>),
  ...EXTRA_VOCAB,
};

export const SETS = setsRaw as Record<string, WriteSet>;
export const COURSE: CourseLevel[] = [
  ...(courseRaw as CourseLevel[]),
  ...EXTRA_COURSE_LEVELS,
];

export const PHONICS = phonicsRaw as unknown as {
  VOWELS: {
    v: string;
    s: { w: string; lo: string; ipa: string };
    l: { w: string; lo: string; ipa: string };
  }[];
  CONS: [string, string, string][];
  CLUSTER: [string, string][];
  EARPAIRS: [string, string][];
  BLENDS: Record<string, string[]>;
  FAMILIES: { e: string; w: string[] }[];
  DIGRAPH: { k: string; w: string; lo: string }[];
  TEAM: { k: string; w: string; lo: string }[];
  SILENT: { a: string; b: string }[];
};

export const STORIES: StoryItem[] = [
  ...(storiesRaw as unknown as StoryItem[]),
  ...EXTRA_STORIES,
];

const baseGrammar = grammarRaw as {
  SUBJ: { en: string; lo: string; s: boolean }[];
  VERB: { en: string; lo: string }[];
  OBJ: { en: string; lo: string }[];
  GTOPIC: GrammarTopic[];
};

export const GRAMMAR = {
  ...baseGrammar,
  GTOPIC: [...baseGrammar.GTOPIC, ...EXTRA_GRAMMAR_TOPICS],
};

export const BUILDER = builderRaw as unknown as {
  BSTEPS: BuilderStep[];
  BLEVELS: { id: string; t: string; items: { en: string; lo: string; w: string }[] }[];
  BSUBJ: { en: string; lo: string; be: string; third: number }[];
  BVERB: { en: string; es: string; past: string; lo: string; obj: [string, string][] }[];
  BADJ: [string, string][];
  BNOUN1: [string, string][];
  BNOUNP: [string, string][];
  BPLACE: [string, string][];
  BTIME: [string, string][];
  BPAST: [string, string][];
  BWH: [string, string][];
};

export const CODE_LESSONS = codeLessonsRaw as Record<string, CodeLanguage>;
export const TYPING_DATA = typingRaw as {
  KBROWS: string[][];
  HOME: Record<string, number>;
  FINGER: Record<string, string>;
  TMODES: { id: string; t: string }[];
  HOMEWORDS: string[];
};

export function getAllVocabWords(): VocabItem[] {
  const out: VocabItem[] = [];
  for (const cat of Object.values(VOCAB)) {
    out.push(...cat.items);
  }
  return out;
}
