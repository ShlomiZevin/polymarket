const repo = require('./settings.repository');
const { ValidationError } = require('../../core/errors');

const EDITABLE_KEYS = new Set([
  'siteName', 'tagline', 'currency', 'primaryColor', 'defaultStartingBalance',
  'allowRegistration', 'showLeaderboard', 'categories', 'heroTitle', 'heroSubtitle',
]);

function getPublic() {
  return repo.getPublic();
}

async function update(patch) {
  if (!patch || typeof patch !== 'object') throw new ValidationError('פטץ לא תקף');
  const clean = {};
  for (const [k, v] of Object.entries(patch)) {
    if (!EDITABLE_KEYS.has(k)) continue;
    clean[k] = v;
  }
  return repo.setMany(clean);
}

module.exports = { getPublic, update };
