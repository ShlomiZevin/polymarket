const express = require('express');
const { asyncHandler } = require('../../core/errors');
const { requireAuth, requireAdmin } = require('../auth/auth.middleware');
const marketsService = require('../markets/markets.service');
const settingsService = require('../settings/settings.service');
const usersService = require('../users/users.service');
const adminService = require('./admin.service');

const router = express.Router();

router.use(requireAuth, requireAdmin);

// Markets CRUD
router.post('/markets', asyncHandler(async (req, res) => {
  const m = await marketsService.create(req.body);
  res.status(201).json({ market: m });
}));
router.patch('/markets/:id', asyncHandler(async (req, res) => {
  const m = await marketsService.patch(parseInt(req.params.id, 10), req.body || {});
  res.json({ market: m });
}));
router.delete('/markets/:id', asyncHandler(async (req, res) => {
  await marketsService.remove(parseInt(req.params.id, 10));
  res.json({ ok: true });
}));
router.post('/markets/:id/resolve', asyncHandler(async (req, res) => {
  const { winningOutcomeIdx } = req.body || {};
  const result = await adminService.resolveMarket(parseInt(req.params.id, 10), parseInt(winningOutcomeIdx, 10));
  res.json(result);
}));

// Users
router.get('/users', asyncHandler(async (_req, res) => {
  res.json({ users: usersService.listPublic() });
}));
router.post('/users/:id/balance', asyncHandler(async (req, res) => {
  const delta = parseFloat(req.body?.delta);
  const newBalance = await adminService.adjustUserBalance(parseInt(req.params.id, 10), delta);
  res.json({ balance: newBalance });
}));
router.post('/users/:id/admin', asyncHandler(async (req, res) => {
  const u = await adminService.setUserAdmin(parseInt(req.params.id, 10), !!req.body?.isAdmin);
  res.json({ user: u });
}));

// Settings
router.patch('/settings', asyncHandler(async (req, res) => {
  const s = await settingsService.update(req.body || {});
  res.json(s);
}));

module.exports = router;
