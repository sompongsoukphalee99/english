import type { ProgressData } from "@english/shared";

export interface PlayerRank {
  xp: number;
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  pct: number;
}

const RANK_TITLES = [
  "ຜູ້ເລີ່ມຕົ້ນ",
  "ນັກຮຽນໃໝ່",
  "ນັກຝຶກດຸໝັ່ນ",
  "ນັກສະສົມຄຳສັບ",
  "ນັກສື່ສານ A1",
  "ນັກສົນທະນາ A2",
  "ຜູ້ຊ່ຽວຊານ B1",
  "ມືອາຊີບ B2",
  "ອາຈານພາສາ",
];

export function computePlayerRank(prog: ProgressData): PlayerRank {
  const knownXp = Object.keys(prog.known).length * 10;
  const unitXp = Object.keys(prog.done).length * 40;
  const examXp = Object.values(prog.exam).filter((s) => s >= 8).length * 150;
  const codeXp = Object.keys(prog.code.done).length * 35;
  const streakXp = (prog.best_streak ?? 0) * 25;
  const bonusXp = prog.best.game_xp ?? 0;

  const xp = knownXp + unitXp + examXp + codeXp + streakXp + bonusXp;
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const pct = Math.round((currentLevelXp / xpPerLevel) * 100);
  const title = RANK_TITLES[Math.min(RANK_TITLES.length - 1, Math.floor((level - 1) / 2))];

  return {
    xp,
    level,
    title,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    pct,
  };
}
