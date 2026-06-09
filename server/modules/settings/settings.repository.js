const db = require('../../core/db');

const DEFAULTS = {
  siteName: 'מרקטס',
  tagline: 'שוק תחזיות בעברית',
  currency: '₪',
  primaryColor: '#3b82f6',
  defaultStartingBalance: 1000,
  allowRegistration: true,
  showLeaderboard: true,
  categories: ['פוליטיקה', 'ספורט', 'כלכלה', 'טכנולוגיה', 'תרבות', 'מזג אוויר', 'אחר'],
  heroTitle: 'תחזיות בכסף אמיתי. תשובות בכסף אמיתי.',
  heroSubtitle: 'בחר שאלה, תחזית את התשובה, וקנה "הסיכוי" שלך. אם צדקת – הרווחת.',
};

function getAll() {
  return { ...DEFAULTS, ...(db.state.settings || {}) };
}
function getPublic() {
  const all = getAll();
  return all;
}
function setMany(patch) {
  return db.withWriteLock((s) => {
    s.settings = { ...s.settings, ...patch };
    return { ...DEFAULTS, ...s.settings };
  });
}
module.exports = { getAll, getPublic, setMany, DEFAULTS };
