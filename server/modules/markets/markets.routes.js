const express = require('express');
const service = require('./markets.service');
const { asyncHandler } = require('../../core/errors');
const { optionalAuth } = require('../auth/auth.middleware');
const positionsRepo = require('../trades/positions.repository');
const tradesRepo = require('../trades/trades.repository');

const router = express.Router();

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const { status, category } = req.query;
  res.json({ markets: service.listShaped({ status, category }) });
}));

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const market = service.getShaped(id);
  const trades = tradesRepo.recentForMarket(id, 25);
  let myPositions = [];
  if (req.user) {
    myPositions = positionsRepo.forUserMarket(req.user.id, id);
  }
  res.json({ market, trades, myPositions });
}));

module.exports = router;
