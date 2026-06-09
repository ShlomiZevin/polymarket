const express = require('express');
const authService = require('./auth.service');
const usersRepo = require('../users/users.repository');
const { asyncHandler } = require('../../core/errors');
const { requireAuth } = require('./auth.middleware');

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const result = await authService.register(req.body || {});
  res.status(201).json(result);
}));

router.post('/login', asyncHandler(async (req, res) => {
  const result = await authService.login(req.body || {});
  res.json(result);
}));

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: usersRepo.publicShape(req.user) });
});

module.exports = router;
