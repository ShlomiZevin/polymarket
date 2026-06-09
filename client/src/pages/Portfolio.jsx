import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioService } from '../services/portfolio.service';
import { useSettings } from '../context/SettingsContext';
import { formatMoney, formatPercent, formatShares, formatDateTime } from '../lib/format';

export default function Portfolio() {
  const { settings } = useSettings();
  const currency = settings?.currency || '₪';
  const [data, setData] = useState(null);

  useEffect(() => {
    portfolioService.get().then(setData).catch(() => setData({ error: 'שגיאה' }));
  }, []);

  if (!data) return <div className="skeleton" style={{ height: 400 }} />;
  if (data.error) return <div className="empty">{data.error}</div>;

  const pnlClass = data.total_pnl >= 0 ? 'gain' : 'loss';

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>התיק שלי</h1>

      <div className="markets-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 24 }}>
        <div className="card">
          <div className="stat-label">יתרה במזומן</div>
          <div className="stat-value" style={{ fontSize: 26 }}>{formatMoney(data.balance, currency)}</div>
        </div>
        <div className="card">
          <div className="stat-label">שווי פוזיציות</div>
          <div className="stat-value" style={{ fontSize: 26 }}>{formatMoney(data.total_position_value, currency)}</div>
        </div>
        <div className="card">
          <div className="stat-label">סה"כ שווי</div>
          <div className="stat-value" style={{ fontSize: 26 }}>{formatMoney(data.net_worth, currency)}</div>
        </div>
        <div className="card">
          <div className="stat-label">רווח/הפסד פתוחים</div>
          <div className={`stat-value tabular ${pnlClass}`} style={{ fontSize: 26 }}>
            {data.total_pnl >= 0 ? '+' : ''}{formatMoney(data.total_pnl, currency)}
          </div>
        </div>
      </div>

      <section className="section">
        <h3 className="section-title">פוזיציות פעילות</h3>
        <div className="card">
          {data.positions.length === 0 ? (
            <div className="empty" style={{ border: 'none', padding: 24 }}>
              <div className="icon">📊</div>
              <div>אין לך עדיין פוזיציות. <Link to="/" style={{ color: 'var(--accent)' }}>בחר שוק</Link> והתחל לקנות סיכויים.</div>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>שוק</th>
                  <th>תוצאה</th>
                  <th className="num">סיכויים</th>
                  <th className="num">עלות ממוצעת</th>
                  <th className="num">מחיר נוכחי</th>
                  <th className="num">שווי</th>
                  <th className="num">רווח/הפסד</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.positions.map((p) => {
                  const avgCost = p.shares > 0 ? p.cost_basis / p.shares : 0;
                  const klass = p.pnl >= 0 ? 'gain' : 'loss';
                  return (
                    <tr key={`${p.market_id}-${p.outcome_idx}`}>
                      <td><Link to={`/market/${p.market_id}`}>{p.market_question}</Link></td>
                      <td>{p.outcome_label}</td>
                      <td className="num">{formatShares(p.shares)}</td>
                      <td className="num">{formatMoney(avgCost, currency)}</td>
                      <td className="num">{formatMoney(p.current_price, currency)} ({formatPercent(p.current_price)})</td>
                      <td className="num">{formatMoney(p.current_value, currency)}</td>
                      <td className={`num ${klass}`}>{p.pnl >= 0 ? '+' : ''}{formatMoney(p.pnl, currency)} ({p.pnl_pct.toFixed(1)}%)</td>
                      <td><Link to={`/market/${p.market_id}`} className="btn btn-sm btn-ghost">לשוק</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">היסטוריית פעולות</h3>
        <div className="card">
          {data.history.length === 0 ? (
            <div className="muted">אין עדיין פעולות.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>זמן</th><th>שוק</th><th>תוצאה</th><th>פעולה</th><th className="num">סיכויים</th><th className="num">סכום</th><th className="num">מחיר/סיכוי</th></tr>
              </thead>
              <tbody>
                {data.history.map((t) => (
                  <tr key={t.id}>
                    <td>{formatDateTime(t.created_at)}</td>
                    <td><Link to={`/market/${t.market_id}`}>{t.market_question}</Link></td>
                    <td>{t.outcome_label}</td>
                    <td>{t.side === 'buy' ? 'קנייה' : 'מכירה'}</td>
                    <td className="num">{formatShares(t.shares)}</td>
                    <td className="num">{formatMoney(t.cost, currency)}</td>
                    <td className="num">{formatMoney(t.price_per_share, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
