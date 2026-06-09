import React from 'react';
import { Link } from 'react-router-dom';
import { formatPercent, formatMoney, timeUntil } from '../lib/format';
import { useSettings } from '../context/SettingsContext';

export default function MarketCard({ market }) {
  const { settings } = useSettings();
  const currency = settings?.currency || '₪';

  const initials = (market.question || '').split(' ').slice(0, 1).join('').slice(0, 2);

  const top2 = market.outcomes
    .map((o, i) => ({ label: o, p: market.prices[i] }))
    .sort((a, b) => b.p - a.p)
    .slice(0, Math.min(market.outcomes.length, 3));

  return (
    <Link to={`/market/${market.id}`} className="market-card">
      <div className="market-card-header">
        <div className="market-icon">{initials || '?'}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="market-category">{market.category}</div>
          <div className="market-question">{market.question}</div>
        </div>
      </div>

      <div className="outcomes-mini">
        {top2.map((o) => (
          <div className="outcome-row" key={o.label}>
            <span className="outcome-name">{o.label}</span>
            <span className="outcome-pct">{formatPercent(o.p)}</span>
          </div>
        ))}
      </div>

      <div className="market-meta">
        <span className="meta-item">💰 מחזור: {formatMoney(market.total_volume, currency)}</span>
        {market.end_date && <span className="meta-item">⏳ {timeUntil(market.end_date)}</span>}
        {market.status !== 'open' && (
          <span className={`pill pill-${market.status}`}>
            {market.status === 'resolved' ? 'נסגר' : 'סגור'}
          </span>
        )}
      </div>
    </Link>
  );
}
