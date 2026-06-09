import React, { useEffect, useMemo, useState } from 'react';
import { tradesService } from '../services/trades.service';
import { marketsService } from '../services/markets.service';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from './Toast';
import { formatMoney, formatPercent, formatShares } from '../lib/format';
import { Link, useNavigate } from 'react-router-dom';

/**
 * The buy/sell sidebar. Talks server quotes on every input change so the user sees
 * exactly how many "chances" their money buys and what the payout would be.
 */
export default function TradePanel({ market, selectedOutcomeIdx, onSelectOutcome, myPositions, onTraded }) {
  const { user, setUser } = useAuth();
  const { settings } = useSettings();
  const { push } = useToast();
  const navigate = useNavigate();
  const currency = settings?.currency || '₪';

  const [side, setSide] = useState('buy');
  const [amount, setAmount] = useState('10');
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);

  const outcomeIdx = selectedOutcomeIdx ?? 0;
  const isResolved = market.status === 'resolved';
  const isClosed = market.status !== 'open';

  const myPosition = useMemo(
    () => (myPositions || []).find((p) => p.outcome_idx === outcomeIdx),
    [myPositions, outcomeIdx]
  );

  useEffect(() => {
    let cancelled = false;
    const a = parseFloat(amount);
    if (!a || a <= 0) { setQuote(null); return; }
    if (side === 'sell' && (!myPosition || myPosition.shares < a)) { setQuote(null); return; }

    marketsService.quote(market.id, side, outcomeIdx, a)
      .then((q) => { if (!cancelled) setQuote(q); })
      .catch(() => { if (!cancelled) setQuote(null); });
    return () => { cancelled = true; };
  }, [amount, side, outcomeIdx, market.id, myPosition]);

  const currentPrice = market.prices[outcomeIdx];
  const outcomeLabel = market.outcomes[outcomeIdx];

  async function submit() {
    if (!user) { navigate('/login'); return; }
    const a = parseFloat(amount);
    if (!a || a <= 0) return;
    setBusy(true);
    try {
      let result;
      if (side === 'buy') {
        result = await tradesService.buy(market.id, outcomeIdx, a);
        push(`קנית ${formatShares(result.sharesAcquired)} סיכויים על "${outcomeLabel}"`, 'success');
      } else {
        result = await tradesService.sell(market.id, outcomeIdx, a);
        push(`מכרת ${formatShares(a)} סיכויים — קיבלת ${formatMoney(result.cashReceived, currency)}`, 'success');
      }
      setUser((u) => u ? { ...u, balance: result.newBalance } : u);
      setAmount('10');
      onTraded?.();
    } catch (e) {
      push(e.message || 'שגיאה', 'error');
    } finally {
      setBusy(false);
    }
  }

  if (isResolved) {
    return (
      <div className="trade-panel">
        <h3>השוק נסגר</h3>
        <div className="explainer">
          התוצאה הנכונה: <strong>{market.outcomes[market.resolved_outcome]}</strong>.
          {' '}המחזיקים בסיכויים הנכונים קיבלו 1{currency} עבור כל סיכוי.
        </div>
      </div>
    );
  }
  if (isClosed) {
    return (
      <div className="trade-panel">
        <h3>השוק סגור למסחר</h3>
        <p className="muted">השוק עדיין לא נסגר רשמית, אבל אי אפשר לקנות או למכור.</p>
      </div>
    );
  }

  const previewShares = side === 'buy' ? quote?.shares : null;
  const previewCash = side === 'sell' ? quote?.cash : null;
  const avgPrice = quote?.avgPrice;
  const payoutIfWin = side === 'buy' ? (quote?.shares || 0) : 0;

  return (
    <div className="trade-panel">
      <div className="row-between">
        <h3>בצע פעולה</h3>
        {user && (
          <span className="muted" style={{ fontSize: 13 }}>
            יתרה: <strong className="tabular">{formatMoney(user.balance, currency)}</strong>
          </span>
        )}
      </div>

      <div className="trade-tabs">
        <button className={`trade-tab ${side === 'buy' ? 'active' : ''}`} onClick={() => setSide('buy')}>
          קנייה ({formatPercent(currentPrice)})
        </button>
        <button
          className={`trade-tab ${side === 'sell' ? 'active' : ''}`}
          onClick={() => setSide('sell')}
          disabled={!myPosition || myPosition.shares <= 0}
        >
          מכירה
        </button>
      </div>

      <div className="explainer">
        <strong>{outcomeLabel}</strong>{' '}— הסיכוי כרגע <strong>{formatPercent(currentPrice)}</strong>.
        {' '}אם <strong>"{outcomeLabel}"</strong> מתממש, כל סיכוי שתחזיק שווה <strong>{currency}1</strong>.
      </div>

      <div className="field">
        <label className="field-label">
          {side === 'buy'
            ? `כמה כסף להשקיע? (${currency})`
            : `כמה סיכויים למכור? (יש לך ${formatShares(myPosition?.shares || 0)})`}
        </label>
        <input
          type="number" min="0" step="any"
          className="input"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={side === 'buy' ? '10' : '0'}
        />
        {side === 'buy' && (
          <div className="amount-chips mt-2">
            {[10, 50, 100, 500].map((v) => (
              <button key={v} className="filter-chip" onClick={() => setAmount(String(v))}>
                {currency}{v}
              </button>
            ))}
          </div>
        )}
      </div>

      {quote && (
        <div className="trade-summary">
          {side === 'buy' ? (
            <>
              <div className="trade-summary-row">
                <span className="label">תקבל</span>
                <span className="value">{formatShares(previewShares)} סיכויים</span>
              </div>
              <div className="trade-summary-row">
                <span className="label">מחיר ממוצע לסיכוי</span>
                <span className="value">{formatMoney(avgPrice || 0, currency)}</span>
              </div>
              <div className="trade-summary-row">
                <span className="label">תקבל אם צדקת</span>
                <span className="value payout">{formatMoney(payoutIfWin, currency)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="trade-summary-row">
                <span className="label">תקבל עכשיו</span>
                <span className="value payout">{formatMoney(previewCash || 0, currency)}</span>
              </div>
              <div className="trade-summary-row">
                <span className="label">מחיר ממוצע לסיכוי</span>
                <span className="value">{formatMoney(avgPrice || 0, currency)}</span>
              </div>
            </>
          )}
        </div>
      )}

      {user ? (
        <button
          className={`btn ${side === 'buy' ? 'btn-success' : 'btn-danger'} btn-block btn-lg`}
          onClick={submit}
          disabled={busy || !amount || parseFloat(amount) <= 0}
        >
          {busy ? '...' : side === 'buy' ? `קנה סיכויים על "${outcomeLabel}"` : 'מכור סיכויים'}
        </button>
      ) : (
        <Link to="/login" className="btn btn-primary btn-block btn-lg">
          התחבר כדי לקנות סיכויים
        </Link>
      )}

      <div className="explainer">
        <strong>איך זה עובד?</strong> אתה בוחר תשובה שאתה חושב שתתקבל וקונה "סיכויים" עליה.
        ככל שיותר אנשים חושבים שזה יקרה — הסיכוי מתייקר.
        כל סיכוי = שקל אחד אם צדקת, אפס אם טעית. הרווח שלך הוא ההפרש.
      </div>
    </div>
  );
}
