const repo = require('./markets.repository');
const amm = require('./amm.service');
const { ValidationError, NotFoundError } = require('../../core/errors');

function shapeMarket(m, opts = {}) {
  if (!m) return null;
  const prices = amm.getPrices(m.shares, m.liquidity_b);
  const out = {
    id: m.id,
    question: m.question,
    description: m.description,
    category: m.category,
    image_url: m.image_url,
    outcomes: m.outcomes,
    prices: prices.map((p) => +p.toFixed(6)),
    liquidity_b: m.liquidity_b,
    end_date: m.end_date,
    status: m.status,
    resolved_outcome: m.resolved_outcome ?? null,
    total_volume: m.total_volume || 0,
    created_at: m.created_at,
  };
  if (opts.includeShares) out.shares = m.shares;
  return out;
}

function listShaped({ status, category } = {}) {
  return repo.list({ status, category }).map((m) => shapeMarket(m));
}

function getShaped(id) {
  const m = repo.findById(id);
  if (!m) throw new NotFoundError('שוק לא נמצא');
  return shapeMarket(m);
}

function getRaw(id) {
  const m = repo.findById(id);
  if (!m) throw new NotFoundError('שוק לא נמצא');
  return m;
}

async function create(input) {
  const { question, description, category, image_url, outcomes, end_date,
          liquidity_b, initial_prices } = input || {};

  if (!question || question.length < 5) throw new ValidationError('שאלה חייבת להיות לפחות 5 תווים');
  if (!Array.isArray(outcomes) || outcomes.length < 2) {
    throw new ValidationError('צריך לפחות 2 תוצאות');
  }
  if (outcomes.some((o) => !o || typeof o !== 'string')) {
    throw new ValidationError('תוצאות לא תקפות');
  }
  const b = parseFloat(liquidity_b) > 0 ? parseFloat(liquidity_b) : 100;

  let shares;
  if (Array.isArray(initial_prices) && initial_prices.length === outcomes.length) {
    shares = amm.initialSharesForPrices(initial_prices, b);
  } else {
    shares = new Array(outcomes.length).fill(0); // uniform prior
  }

  const market = await repo.insert({
    question,
    description: description || '',
    category: category || 'אחר',
    image_url: image_url || '',
    outcomes,
    shares,
    liquidity_b: b,
    end_date: end_date || null,
    status: 'open',
    resolved_outcome: null,
    total_volume: 0,
    created_at: new Date().toISOString(),
  });
  return shapeMarket(market);
}

async function patch(id, input) {
  const m = repo.findById(id);
  if (!m) throw new NotFoundError('שוק לא נמצא');
  const allowed = ['question', 'description', 'category', 'image_url', 'end_date', 'status'];
  const clean = {};
  for (const k of allowed) if (input[k] !== undefined) clean[k] = input[k];
  if (clean.status && !['open', 'closed', 'resolved'].includes(clean.status)) {
    throw new ValidationError('סטטוס לא תקף');
  }
  const updated = await repo.update(id, clean);
  return shapeMarket(updated);
}

async function remove(id) {
  const m = repo.findById(id);
  if (!m) throw new NotFoundError('שוק לא נמצא');
  await repo.remove(id);
  return { ok: true };
}

module.exports = { listShaped, getShaped, getRaw, create, patch, remove, shapeMarket };
