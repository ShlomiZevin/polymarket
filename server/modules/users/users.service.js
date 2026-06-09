const repo = require('./users.repository');
const { NotFoundError } = require('../../core/errors');

function getById(id) {
  const u = repo.findById(id);
  if (!u) throw new NotFoundError('משתמש לא נמצא');
  return u;
}
function listPublic() {
  return repo.listAll().map(repo.publicShape);
}
function adjustBalance(userId, delta) {
  return repo.updateBalance(userId, delta);
}
module.exports = { getById, listPublic, adjustBalance, publicShape: repo.publicShape };
