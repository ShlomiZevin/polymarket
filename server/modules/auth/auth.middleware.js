const authService = require('./auth.service');
const usersRepo = require('../users/users.repository');
const { AuthError, ForbiddenError } = require('../../core/errors');

function readToken(req) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  return h.slice('Bearer '.length).trim();
}

function requireAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(new AuthError('נדרשת התחברות'));
  try {
    const payload = authService.verifyToken(token);
    const user = usersRepo.findById(payload.sub);
    if (!user) return next(new AuthError('משתמש לא קיים'));
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

function requireAdmin(req, _res, next) {
  if (!req.user) return next(new AuthError('נדרשת התחברות'));
  if (!req.user.is_admin) return next(new ForbiddenError('נדרשת הרשאת מנהל'));
  next();
}

function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next();
  try {
    const payload = authService.verifyToken(token);
    req.user = usersRepo.findById(payload.sub) || null;
  } catch (_e) {
    req.user = null;
  }
  next();
}

module.exports = { requireAuth, requireAdmin, optionalAuth };
