const express = require('express');
const service = require('./trades.service');
const { asyncHandler } = require('../../core/errors');
const { requireAuth } = require('../auth/auth.middleware');

const router = express.Router();

router.post('/:id/buy', requireAuth, asyncHandler(async (req, res) => {
  const marketId = parseInt(req.params.id, 10);
  const { outcomeIdx, amount } = req.body || {};
  const result = await service.buy(req.user.id, marketId, outcomeIdx, amount);
  res.json(result);
}));

router.post('/:id/sell', requireAuth, asyncHandler(async (req, res) => {
  const marketId = parseInt(req.params.id, 10);
  const { outcomeIdx, shares } = req.body || {};
  const result = await service.sell(req.user.id, marketId, outcomeIdx, shares);
  res.json(result);
}));

router.get('/:id/quote', asyncHandler(async (req, res) => {
  const marketId = parseInt(req.params.id, 10);
  const { side, outcomeIdx, amount } = req.query;
  const result = service.quote(marketId, parseInt(outcomeIdx, 10), side, amount);
  res.json(result);
}));

module.exports = router;
