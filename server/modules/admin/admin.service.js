const db = require('../../core/db');
const marketsRepo = require('../markets/markets.repository');
const positionsRepo = require('../trades/positions.repository');
const usersRepo = require('../users/users.repository');
const { NotFoundError, ValidationError } = require('../../core/errors');

/** Pay out each $1 to holders of the winning outcome, then drop all positions for the market. */
async function resolveMarket(marketId, winningOutcomeIdx) {
  return db.withWriteLock((s) => {
    const m = s.markets.find((x) => x.id === marketId);
    if (!m) throw new NotFoundError('שוק לא נמצא');
    if (m.status === 'resolved') throw new ValidationError('השוק כבר נסגר');
    if (winningOutcomeIdx < 0 || winningOutcomeIdx >= m.outcomes.length) {
      throw new ValidationError('תוצאה לא תקפה');
    }

    const positions = s.positions.filter((p) => p.market_id === marketId);
    const payouts = [];
    for (const pos of positions) {
      if (pos.outcome_idx === winningOutcomeIdx && pos.shares > 0) {
        const user = s.users.find((u) => u.id === pos.user_id);
        if (user) {
          user.balance = +(user.balance + pos.shares).toFixed(4);
          payouts.push({ user_id: user.id, amount: pos.shares });
        }
      }
    }
    s.positions = s.positions.filter((p) => p.market_id !== marketId);
    m.status = 'resolved';
    m.resolved_outcome = winningOutcomeIdx;
    m.resolved_at = new Date().toISOString();
    return { marketId, winningOutcomeIdx, payouts };
  });
}

async function adjustUserBalance(userId, delta) {
  return db.withWriteLock((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new NotFoundError('משתמש לא נמצא');
    u.balance = +(u.balance + delta).toFixed(4);
    return u.balance;
  });
}

async function setUserAdmin(userId, isAdmin) {
  return db.withWriteLock((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new NotFoundError('משתמש לא נמצא');
    u.is_admin = isAdmin ? 1 : 0;
    return u;
  });
}

module.exports = { resolveMarket, adjustUserBalance, setUserAdmin };
