const db = require('../../core/db');

function list({ status, category } = {}) {
  let arr = db.state.markets.slice();
  if (status) arr = arr.filter((m) => m.status === status);
  if (category) arr = arr.filter((m) => m.category === category);
  arr.sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
  return arr;
}
function findById(id) {
  return db.state.markets.find((m) => m.id === id) || null;
}
function insert(market) {
  return db.withWriteLock((s) => {
    const id = db.nextId('markets');
    const record = { id, ...market };
    s.markets.push(record);
    return record;
  });
}
function update(id, patch) {
  return db.withWriteLock((s) => {
    const m = s.markets.find((x) => x.id === id);
    if (!m) throw new Error('market not found');
    Object.assign(m, patch);
    return m;
  });
}
function setShares(id, shares, addVolume = 0) {
  return db.withWriteLock((s) => {
    const m = s.markets.find((x) => x.id === id);
    if (!m) throw new Error('market not found');
    m.shares = shares;
    m.total_volume = +((m.total_volume || 0) + addVolume).toFixed(4);
    return m;
  });
}
function remove(id) {
  return db.withWriteLock((s) => {
    s.markets = s.markets.filter((m) => m.id !== id);
    s.positions = s.positions.filter((p) => p.market_id !== id);
    s.trades = s.trades.filter((t) => t.market_id !== id);
  });
}
module.exports = { list, findById, insert, update, setShares, remove };
