const db = require('../../core/db');

function insert(trade) {
  return db.withWriteLock((s) => {
    const id = db.nextId('trades');
    const record = { id, ...trade };
    s.trades.push(record);
    return record;
  });
}
function recentForMarket(marketId, limit = 25) {
  return db.state.trades
    .filter((t) => t.market_id === marketId)
    .sort((a, b) => (b.created_at > a.created_at ? 1 : -1))
    .slice(0, limit);
}
function listForUser(userId) {
  return db.state.trades
    .filter((t) => t.user_id === userId)
    .sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
}
module.exports = { insert, recentForMarket, listForUser };
