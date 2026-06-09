const db = require('../../core/db');

function forUser(userId) {
  return db.state.positions.filter((p) => p.user_id === userId);
}
function forUserMarket(userId, marketId) {
  return db.state.positions.filter((p) => p.user_id === userId && p.market_id === marketId);
}
function forUserMarketOutcome(userId, marketId, outcomeIdx) {
  return db.state.positions.find(
    (p) => p.user_id === userId && p.market_id === marketId && p.outcome_idx === outcomeIdx
  ) || null;
}
function upsert(userId, marketId, outcomeIdx, deltaShares, deltaCost) {
  return db.withWriteLock((s) => {
    let p = s.positions.find(
      (x) => x.user_id === userId && x.market_id === marketId && x.outcome_idx === outcomeIdx
    );
    if (!p) {
      p = {
        id: db.nextId('positions'),
        user_id: userId,
        market_id: marketId,
        outcome_idx: outcomeIdx,
        shares: 0,
        cost_basis: 0,
      };
      s.positions.push(p);
    }
    p.shares = +(p.shares + deltaShares).toFixed(8);
    p.cost_basis = +(p.cost_basis + deltaCost).toFixed(8);
    if (p.shares <= 1e-8) {
      s.positions = s.positions.filter((x) => x.id !== p.id);
    }
    return p;
  });
}
function removeAllForMarket(marketId) {
  return db.withWriteLock((s) => {
    s.positions = s.positions.filter((p) => p.market_id !== marketId);
  });
}
function listForMarket(marketId) {
  return db.state.positions.filter((p) => p.market_id === marketId);
}
module.exports = { forUser, forUserMarket, forUserMarketOutcome, upsert, removeAllForMarket, listForMarket };
