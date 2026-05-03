import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../data');

const FILE_MAP = {
  campaigns: path.join(DATA_DIR, 'campaigns.json'),
  uploads: path.join(DATA_DIR, 'uploads.json'),
  icps: path.join(DATA_DIR, 'icps.json'),
  personas: path.join(DATA_DIR, 'personas.json'),
  accounts: path.join(DATA_DIR, 'accounts.json'),
  stakeholders: path.join(DATA_DIR, 'stakeholders.json'),
};

export function initStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const filePath of Object.values(FILE_MAP)) {
    if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, '[]', 'utf-8');
  }
}

function filePath(entity) {
  const p = FILE_MAP[entity];
  if (!p) throw new Error(`Unknown entity: ${entity}`);
  return p;
}

export function readAll(entity) {
  return JSON.parse(fs.readFileSync(filePath(entity), 'utf-8'));
}

export function writeAll(entity, array) {
  fs.writeFileSync(filePath(entity), JSON.stringify(array, null, 2), 'utf-8');
}

export function findById(entity, id) {
  return readAll(entity).find((item) => item.id === id) || null;
}

export function findWhere(entity, predicate) {
  return readAll(entity).filter(predicate);
}

export function create(entity, obj) {
  const all = readAll(entity);
  const record = { id: uuidv4(), ...obj, createdAt: new Date().toISOString() };
  all.push(record);
  writeAll(entity, all);
  return record;
}

export function update(entity, id, patch) {
  const all = readAll(entity);
  const idx = all.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  writeAll(entity, all);
  return all[idx];
}

export function remove(entity, id) {
  const all = readAll(entity);
  const idx = all.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  all.splice(idx, 1);
  writeAll(entity, all);
  return true;
}
