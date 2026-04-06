import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_DB } from "./constants.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, "..", "..", "data", "db.json");

let writeQueue = Promise.resolve();

async function ensureDbFile() {
  try {
    await access(dbPath, constants.F_OK);
  } catch {
    await mkdir(join(__dirname, "..", "..", "data"), { recursive: true });
    await writeFile(dbPath, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
  }
}

function normalizeDb(raw) {
  return {
    products: Array.isArray(raw.products) ? raw.products : [],
    orders: Array.isArray(raw.orders) ? raw.orders : [],
    customers: Array.isArray(raw.customers) ? raw.customers : [],
    history: Array.isArray(raw.history) ? raw.history : [],
  };
}

export async function readDb() {
  await ensureDbFile();
  const raw = await readFile(dbPath, "utf8");
  return normalizeDb(JSON.parse(raw));
}

async function writeDb(db) {
  await writeFile(dbPath, JSON.stringify(db, null, 2), "utf8");
}

export function mutateDb(mutator) {
  const task = writeQueue.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  });

  writeQueue = task.catch(() => undefined);
  return task;
}

export function getDbPath() {
  return dbPath;
}
