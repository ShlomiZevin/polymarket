import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { marketsService } from '../services/markets.service';
import { useSettings } from '../context/SettingsContext';
import TradePanel from '../components/TradePanel';
import { formatPercent, formatMoney, formatShares, formatDate, formatDateTime } from '../lib/format';

export default function MarketDetail() {
  const { id } = useParams();
  const { settings } = useSettings();
  const currency = settings?.currency || '₪';
  const [data, setData] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const load = useCallback(async () => {
    try {
      const r = await marketsService.get(id);
      setData(r);
    } catch (e) {
      setData({ error: e.message });
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (data && data.error) {
    return (
      <div className="empty">
        <div className="icon">❌</div>
        <div>{data.error}</div>
        <Link to="/" className="btn btn-ghost mt-4">חזרה לשווקים</Link>
      </div>
    );
  }
  if (!data) {
    return <div className="skeleton" style={{ height: 400 }} />;
  }
  const { market, trades, myPositions } = data;

  return (
    <div className="market-detail-grid">
      <div>
        <div className="detail-header">
          <div className="row" style={{ gap: 8 }}>
            <span className="market-category">{market.category}</span>
            <span className={`pill pill-${market.status}`}>
              {market.status === 'open' ? 'פעיל' : market.status === 'resolved' ? 'נסגר' : 'סגור'}
            </span>
          </div>
          <h1 className="detail-title">{market.question}</h1>
          {market.description && <p className="detail-description">{market.description}</p>}
        </div>

        <div className="detail-stats">
          <div className="stat">
            <span className="stat-label">מחזור</span>
            <span className="stat-value">{formatMoney(market.total_volume, currency)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">תאריך סיום</span>
            <span className="stat-value">{formatDate(market.end_date)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">תוצאות</span>
            <span className="stat-value">{market.outcomes.length}</span>
          </div>
        </div>

        <section className="section">
          <h3 className="section-title">בחר תוצאה לקנייה</h3>
          <div className="outcomes-panel">
            {market.outcomes.map((label, i) => (
              <div
                key={i}
                className={`outcome-card ${selectedIdx === i ? 'selected' : ''}`}
                onClick={() => setSelectedIdx(i)}
              >
                <div className="outcome-card-name">
                  {label}
                  {market.status === 'resolved' && market.resolved_outcome === i && (
                    <span className="pill pill-open" style={{ marginInlineStart: 8 }}>זה מה שקרה</span>
                  )}
                </div>
                <div className="outcome-card-price">
                  <span className="outcome-card-pct">{formatPercent(market.prices[i])}</span>
                  <span className="outcome-card-cents">{formatMoney(market.prices[i], currency)} לסיכוי</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {myPositions && myPositions.length > 0 && (
          <section className="section">
            <h3 className="section-title">הפוזיציות שלך בשוק הזה</h3>
            <div className="card">
              <table className="table">
                <thead><tr><th>תוצאה</th><th className="num">סיכויים</th><th className="num">עלות</th><th className="num">שווי נוכחי</th></tr></thead>
                <tbody>
                  {myPositions.map((p) => {
                    const price = market.prices[p.outcome_idx];
                    const value = p.shares * price;
                    return (
                      <tr key={p.id}>
                        <td>{market.outcomes[p.outcome_idx]}</td>
                        <td className="num">{formatShares(p.shares)}</td>
                        <td className="num">{formatMoney(p.cost_basis, currency)}</td>
                        <td className="num">{formatMoney(value, currency)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="section">
          <h3 className="section-title">פעולות אחרונות בשוק</h3>
          <div className="card">
            {trades.length === 0 ? (
              <div className="muted">עדיין לא בוצעו פעולות בשוק הזה.</div>
            ) : (
              <table className="table">
                <thead><tr><th>זמן</th><th>תוצאה</th><th>פעולה</th><th className="num">סיכויים</th><th className="num">סכום</th><th className="num">מחיר/סיכוי</th></tr></thead>
                <tbody>
                  {trades.map((t) => (
                    <tr key={t.id}>
                      <td>{formatDateTime(t.created_at)}</td>
                      <td>{market.outcomes[t.outcome_idx]}</td>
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

      <TradePanel
        market={market}
        selectedOutcomeIdx={selectedIdx}
        onSelectOutcome={setSelectedIdx}
        myPositions={myPositions}
        onTraded={load}
      />
    </div>
  );
}
