export function formatMoney(amount, currency = '₪') {
  const n = Number(amount) || 0;
  return `${currency}${n.toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(ratio, digits = 0) {
  const n = (Number(ratio) || 0) * 100;
  return `${n.toFixed(digits)}%`;
}

export function formatShares(s) {
  return Number(s || 0).toLocaleString('he-IL', { maximumFractionDigits: 2 });
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('he-IL', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' });
}

export function timeUntil(iso) {
  if (!iso) return '';
  const ms = new Date(iso) - new Date();
  if (ms <= 0) return 'הסתיים';
  const day = 24 * 60 * 60 * 1000;
  if (ms > day) return `${Math.floor(ms / day)} ימים`;
  return `${Math.floor(ms / (60 * 60 * 1000))} שעות`;
}
