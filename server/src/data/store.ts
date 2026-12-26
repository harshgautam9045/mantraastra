import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSchema } from '../types/index.js';
import { createSeedData } from './seed.js';

const dataDir = path.resolve(process.cwd(), 'data');
const dbFile = path.join(dataDir, 'nivasa.db.json');

function loadDb(): DatabaseSchema {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbFile)) {
    const seeded = createSeedData();
    fs.writeFileSync(dbFile, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
  try {
    const raw = fs.readFileSync(dbFile, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    parsed.gateRequests = Array.isArray(parsed.gateRequests) ? parsed.gateRequests : [];
    return parsed;
  } catch {
    const seeded = createSeedData();
    fs.writeFileSync(dbFile, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
}

export const db: DatabaseSchema = loadDb();

export function saveDb(): void {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf8');
}
