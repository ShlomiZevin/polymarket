const express = require('express');
const service = require('./settings.service');
const { asyncHandler } = require('../../core/errors');

const router = express.Router();

router.get('/', asyncHandler(async (_req, res) => {
  res.json(service.getPublic());
}));

module.exports = router;
