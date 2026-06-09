const express = require('express');
const service = require('./portfolio.service');
const { asyncHandler } = require('../../core/errors');
const { requireAuth } = require('../auth/auth.middleware');

const router = express.Router();

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  res.json(service.summaryFor(req.user.id, req.user));
}));

module.exports = router;
