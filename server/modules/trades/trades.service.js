const db = require('../../core/db');
const marketsRepo = require('../markets/markets.repository');
const positionsRepo = require('./positions.repository');
const tradesRepo = require('./trades.repository');
const usersRepo = require('../users/users.repository');
const amm = require('../markets/amm.service');
const { ValidationError, NotFoundError, ForbiddenError } = require('../../core/errors');

/**
 * Buy and sell are wrapped in withWriteLock so balance, shares, position, and trade row
 * either all advance together or none do. This is the JSON-store stand-in for a SQL TX.
 */

async function buy(userId, marketId, outcomeIdx, cash) {
  cash = parseFloat(cash);
  outcomeIdx = parseInt(outcomeIdx, 10);
  if (!(cash > 0)) throw new ValidationError('סכום קנייה לא תקף');

  return db.withWriteLock((s) => {
    const user = s.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundError('משתמש לא נמצא');
    const m = s.markets.find((x) => x.id === marketId);
    if (!m) throw new NotFoundError('שוק לא נמצא');
    if (m.status !== 'open') throw new ForbiddenError('השוק סגור למסחר');
    if (outcomeIdx < 0 || outcomeIdx >= m.outcomes.length) {
      throw new ValidationError('תוצאה לא תקפה');
    }
    if (user.balance < cash) throw new ValidationError('יתרה לא מספיקה');

    const sharesBought = amm.sharesForCash(m.shares, outcomeIdx, cash, m.liquidity_b);
    const newShares = amm.applyTrade(m.shares, outcomeIdx, sharesBought);
    const pricePerShare = cash / sharesBought;

    user.balance = +(user.balance - cash).toFixed(4);
    m.shares = newShares;
    m.total_volume = +((m.total_volume || 0) + cash).toFixed(4);

    let position = s.positions.find(
      (p) => p.user_id === userId && p.market_id === marketId && p.outcome_idx === outcomeIdx
    );
    if (!position) {
      position = {
        id: db.nextId('positions'),
        user_id: userId, market_id: marketId, outcome_idx: outcomeIdx,
        shares: 0, cost_basis: 0,
      };
      s.positions.push(position);
    }
    position.shares = +(position.shares + sharesBought).toFixed(8);
    position.cost_basis = +(position.cost_basis + cash).toFixed(8);

    const trade = {
      id: db.nextId('trades'),
      user_id: userId, market_id: marketId, outcome_idx: outcomeIdx,
      side: 'buy', shares: sharesBought, cost: cash, price_per_share: pricePerShare,
      created_at: new Date().toISOString(),
    };
    s.trades.push(trade);

    const prices = amm.getPrices(m.shares, m.liquidity_b);
    return {
      trade,
      newBalance: user.balance,
      newPrices: prices,
      sharesAcquired: sharesBought,
    };
  });
}

async function sell(userId, marketId, outcomeIdx, sharesToSell) {
  sharesToSell = parseFloat(sharesToSell);
  outcomeIdx = parseInt(outcomeIdx, 10);
  if (!(sharesToSell > 0)) throw new ValidationError('כמות מניות לא תקפה');

  return db.withWriteLock((s) => {
    const user = s.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundError('משתמש לא נמצא');
    const m = s.markets.find((x) => x.id === marketId);
    if (!m) throw new NotFoundError('שוק לא נמצא');
    if (m.status !== 'open') throw new ForbiddenError('השוק סגור למסחר');
    if (outcomeIdx < 0 || outcomeIdx >= m.outcomes.length) {
      throw new ValidationError('תוצאה לא תקפה');
    }

    const position = s.positions.find(
      (p) => p.user_id === userId && p.market_id === marketId && p.outcome_idx === outcomeIdx
    );
    if (!position || position.shares < sharesToSell - 1e-8) {
      throw new ValidationError('אין מספיק מניות למכירה');
    }

    const cashOut = amm.cashForSell(m.shares, outcomeIdx, sharesToSell, m.liquidity_b);
    if (cashOut <= 0) throw new ValidationError('לא ניתן לבצע מכירה כרגע');

    const newShares = amm.applyTrade(m.shares, outcomeIdx, -sharesToSell);
    const pricePerShare = cashOut / sharesToSell;

    user.balance = +(user.balance + cashOut).toFixed(4);
    m.shares = newShares;
    m.total_volume = +((m.total_volume || 0) + cashOut).toFixed(4);

    const ratioSold = sharesToSell / position.shares;
    const basisReduction = position.cost_basis * ratioSold;
    position.shares = +(position.shares - sharesToSell).toFixed(8);
    position.cost_basis = +(position.cost_basis - basisReduction).toFixed(8);
    if (position.shares <= 1e-8) {
      s.positions = s.positions.filter((p) => p.id !== position.id);
    }

    const trade = {
      id: db.nextId('trades'),
      user_id: userId, market_id: marketId, outcome_idx: outcomeIdx,
      side: 'sell', shares: sharesToSell, cost: cashOut, price_per_share: pricePerShare,
      created_at: new Date().toISOString(),
    };
    s.trades.push(trade);

    const prices = amm.getPrices(m.shares, m.liquidity_b);
    return {
      trade,
      newBalance: user.balance,
      newPrices: prices,
      cashReceived: cashOut,
    };
  });
}

/** Quote: how many shares you'd get for X cash, or how much cash you'd get for selling Y shares. */
function quote(marketId, outcomeIdx, side, amount) {
  const m = marketsRepo.findById(marketId);
  if (!m) throw new NotFoundError('שוק לא נמצא');
  if (outcomeIdx < 0 || outcomeIdx >= m.outcomes.length) throw new ValidationError('תוצאה לא תקפה');
  amount = parseFloat(amount);
  if (!(amount > 0)) return { amount: 0, price: amm.getPrices(m.shares, m.liquidity_b)[outcomeIdx] };
  if (side === 'buy') {
    const shares = amm.sharesForCash(m.shares, outcomeIdx, amount, m.liquidity_b);
    return { shares, avgPrice: amount / shares };
  }
  if (side === 'sell') {
    const cash = amm.cashForSell(m.shares, outcomeIdx, amount, m.liquidity_b);
    return { cash, avgPrice: cash / amount };
  }
  throw new ValidationError('צד לא תקף');
}

module.exports = { buy, sell, quote };
