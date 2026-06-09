const db = require('../../core/db');

function findById(id) {
  return db.state.users.find((u) => u.id === id) || null;
}
function findByUsername(username) {
  return db.state.users.find((u) => u.username.toLowerCase() === username.toLowerCase()) || null;
}
function listAll() {
  return db.state.users.slice();
}
function insert(user) {
  return db.withWriteLock((s) => {
    const id = db.nextId('users');
    const record = { id, ...user };
    s.users.push(record);
    return record;
  });
}
function updateBalance(userId, delta) {
  return db.withWriteLock((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new Error('user not found');
    u.balance = +(u.balance + delta).toFixed(4);
    return u.balance;
  });
}
function update(userId, patch) {
  return db.withWriteLock((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (!u) throw new Error('user not found');
    Object.assign(u, patch);
    return u;
  });
}
function publicShape(u) {
  if (!u) return null;
  const { password_hash, ...rest } = u;
  return rest;
}
module.exports = { findById, findByUsername, listAll, insert, updateBalance, update, publicShape };
