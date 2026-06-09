const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const usersRepo = require('../users/users.repository');
const { ValidationError, ConflictError, AuthError } = require('../../core/errors');

function signToken(user) {
  return jwt.sign({ sub: user.id, isAdmin: !!user.is_admin }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

async function register({ username, password, displayName }) {
  if (!username || username.length < 3) throw new ValidationError('שם משתמש חייב להיות לפחות 3 תווים');
  if (!password || password.length < 4) throw new ValidationError('סיסמה חייבת להיות לפחות 4 תווים');
  if (usersRepo.findByUsername(username)) throw new ConflictError('שם המשתמש כבר תפוס');

  const hash = await bcrypt.hash(password, 10);
  const user = await usersRepo.insert({
    username,
    password_hash: hash,
    display_name: displayName || username,
    balance: env.defaultStartingBalance,
    is_admin: 0,
    created_at: new Date().toISOString(),
  });
  return { token: signToken(user), user: usersRepo.publicShape(user) };
}

async function login({ username, password }) {
  const user = usersRepo.findByUsername(username || '');
  if (!user) throw new AuthError('פרטי התחברות שגויים');
  const ok = await bcrypt.compare(password || '', user.password_hash);
  if (!ok) throw new AuthError('פרטי התחברות שגויים');
  return { token: signToken(user), user: usersRepo.publicShape(user) };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (e) {
    throw new AuthError('טוקן לא תקף');
  }
}

module.exports = { register, login, verifyToken, signToken };
