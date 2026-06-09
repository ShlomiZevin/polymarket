const fs = require('fs');
const path = require('path');
const env = require('../config/env');

const DB_PATH = path.isAbsolute(env.dataFile)
  ? env.dataFile
  : path.join(__dirname, '..', env.dataFile);

const emptyState = () => ({
  meta: { nextId: { users: 1, markets: 1, positions: 1, trades: 1 } },
  users: [],
  markets: [],
  positions: [],
  trades: [],
  settings: {},
});

let state = null;

function load() {
  if (state) return state;
  if (fs.existsSync(DB_PATH)) {
    try {
      state = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      if (!state.meta) state.meta = emptyState().meta;
    } catch (e) {
      console.error('Failed to parse DB file, starting fresh:', e.message);
      state = emptyState();
    }
  } else {
    state = emptyState();
    persist();
  }
  return state;
}

function persist() {
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

let chain = Promise.resolve();
function withWriteLock(fn) {
  const next = chain.then(async () => {
    const result = await fn(state);
    persist();
    return result;
  });
  chain = next.catch(() => {});
  return next;
}

function nextId(table) {
  const id = state.meta.nextId[table] || 1;
  state.meta.nextId[table] = id + 1;
  return id;
}

function reset() {
  state = emptyState();
  persist();
}

module.exports = { load, persist, withWriteLock, nextId, reset, get state() { return state; } };
