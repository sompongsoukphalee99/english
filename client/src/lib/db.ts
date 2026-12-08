import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { createEmptyProgress, normalizeProgress, type ProgressData } from "@english/shared";

interface TrainerDB extends DBSchema {
  kv: {
    key: string;
    value: unknown;
  };
  ink: {
    key: string;
    value: {
      word: string;
      strokes: number[][][];
      score: number;
      updatedAt: number;
    };
  };
}

const DB_NAME = "lao-english-trainer-db";
const DB_VERSION = 1;
const LEGACY_LS_KEY = "lao-en-trainer-v1";

let dbPromise: Promise<IDBPDatabase<TrainerDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<TrainerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("kv")) {
          db.createObjectStore("kv");
        }
        if (!db.objectStoreNames.contains("ink")) {
          db.createObjectStore("ink", { keyPath: "word" });
        }
      },
    });
  }
  return dbPromise;
}

export async function loadLocalProgress(): Promise<ProgressData> {
  try {
    const db = await getDb();
    const saved = await db.get("kv", "progress");
    if (saved) {
      return normalizeProgress(saved);
    }
    // Migrate seamlessly from legacy single-file localStorage if present
    const legacyRaw = localStorage.getItem(LEGACY_LS_KEY);
    if (legacyRaw) {
      const parsed = normalizeProgress(JSON.parse(legacyRaw));
      // Extract legacy inline ink arrays into dedicated IndexedDB ink store
      for (const [word, entry] of Object.entries(parsed.written)) {
        if (entry.ink && Array.isArray(entry.ink)) {
          await db.put("ink", {
            word,
            strokes: entry.ink,
            score: entry.s,
            updatedAt: entry.t,
          });
          delete entry.ink;
        }
      }
      await db.put("kv", parsed, "progress");
      return parsed;
    }
  } catch {
    // Fallback to empty progress if storage is unavailable
  }
  return createEmptyProgress();
}

export async function saveLocalProgress(progress: ProgressData): Promise<void> {
  try {
    const db = await getDb();
    await db.put("kv", progress, "progress");
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function saveLocalInk(
  word: string,
  strokes: number[][][],
  score: number
): Promise<void> {
  try {
    const db = await getDb();
    await db.put("ink", { word, strokes, score, updatedAt: Date.now() });
  } catch {
    // Ignore
  }
}

export async function loadLocalInk(word: string): Promise<number[][][] | null> {
  try {
    const db = await getDb();
    const row = await db.get("ink", word);
    return row?.strokes ?? null;
  } catch {
    return null;
  }
}
