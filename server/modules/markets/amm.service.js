/**
 * LMSR (Logarithmic Market Scoring Rule) — Polymarket-style pricing.
 *
 * State per market: shares[] (one per outcome), b (liquidity).
 * Price of outcome i: p_i = e^(q_i/b) / Σ e^(q_j/b)  — sums to 1 (a probability).
 * Cost to buy Δ shares of outcome i:
 *     ΔC = b * ln( (S * (e^(X/b) - 1) + E_i) / E_i )  ← solved for shares when given a cash amount X
 *     ΔC = b * (ln(S_new) - ln(S_old))                ← straight cost for a known share count
 *
 * Numerical safety: we offset all q_j/b by the max before exp() to avoid overflow.
 */

function offsetExps(shares, b) {
  const ratios = shares.map((q) => q / b);
  const M = Math.max(...ratios);
  const E = ratios.map((r) => Math.exp(r - M));
  const S = E.reduce((a, x) => a + x, 0);
  return { E, S, M };
}

function getPrices(shares, b) {
  const { E, S } = offsetExps(shares, b);
  return E.map((e) => e / S);
}

function costOf(shares, b) {
  const { S, M } = offsetExps(shares, b);
  return b * (Math.log(S) + M);
}

/** How many shares of outcome i can $X buy from current state? */
function sharesForCash(shares, outcomeIdx, cash, b) {
  if (cash <= 0) return 0;
  const { E, S } = offsetExps(shares, b);
  const Ei = E[outcomeIdx];
  const numerator = S * (Math.exp(cash / b) - 1) + Ei;
  const delta = b * Math.log(numerator / Ei);
  return delta;
}

/** Cost (cash) to buy `delta` shares of outcome i. */
function cashForShares(shares, outcomeIdx, delta, b) {
  if (delta === 0) return 0;
  const c0 = costOf(shares, b);
  const next = shares.slice();
  next[outcomeIdx] = next[outcomeIdx] + delta;
  const c1 = costOf(next, b);
  return c1 - c0;
}

/** Receipt (cash) for selling `delta` shares of outcome i. Caller verifies user owns them. */
function cashForSell(shares, outcomeIdx, delta, b) {
  if (delta <= 0) return 0;
  return -cashForShares(shares, outcomeIdx, -delta, b);
}

function applyTrade(shares, outcomeIdx, deltaShares) {
  const next = shares.slice();
  next[outcomeIdx] = +(next[outcomeIdx] + deltaShares).toFixed(8);
  return next;
}

/** Build initial share vector that yields the requested probability distribution. */
function initialSharesForPrices(prices, b) {
  const sum = prices.reduce((a, x) => a + x, 0);
  const norm = prices.map((p) => p / sum);
  return norm.map((p) => b * Math.log(p));
}

module.exports = {
  getPrices,
  costOf,
  sharesForCash,
  cashForShares,
  cashForSell,
  applyTrade,
  initialSharesForPrices,
};
