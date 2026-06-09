const positionsRepo = require('../trades/positions.repository');
const tradesRepo = require('../trades/trades.repository');
const marketsRepo = require('../markets/markets.repository');
const amm = require('../markets/amm.service');

function summaryFor(userId, user) {
  const positions = positionsRepo.forUser(userId);

  const enriched = positions.map((p) => {
    const market = marketsRepo.findById(p.market_id);
    if (!market) return null;
    const prices = amm.getPrices(market.shares, market.liquidity_b);
    const currentPrice = prices[p.outcome_idx];
    const currentValue = p.shares * currentPrice;
    const pnl = currentValue - p.cost_basis;
    const pnlPct = p.cost_basis > 0 ? (pnl / p.cost_basis) * 100 : 0;
    return {
      market_id: market.id,
      market_question: market.question,
      market_status: market.status,
      outcome_idx: p.outcome_idx,
      outcome_label: market.outcomes[p.outcome_idx],
      shares: p.shares,
      cost_basis: p.cost_basis,
      current_price: currentPrice,
      current_value: currentValue,
      pnl,
      pnl_pct: pnlPct,
    };
  }).filter(Boolean);

  const totalPositionValue = enriched.reduce((s, p) => s + p.current_value, 0);
  const totalCostBasis = enriched.reduce((s, p) => s + p.cost_basis, 0);
  const totalPnl = totalPositionValue - totalCostBasis;

  const history = tradesRepo.listForUser(userId).slice(0, 50).map((t) => {
    const m = marketsRepo.findById(t.market_id);
    return {
      ...t,
      market_question: m?.question || '—',
      outcome_label: m?.outcomes?.[t.outcome_idx] || '—',
    };
  });

  return {
    balance: user.balance,
    total_position_value: totalPositionValue,
    total_cost_basis: totalCostBasis,
    total_pnl: totalPnl,
    net_worth: user.balance + totalPositionValue,
    positions: enriched,
    history,
  };
}

module.exports = { summaryFor };
