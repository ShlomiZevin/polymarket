import React, { useEffect, useState } from 'react';
import { marketsService } from '../../services/markets.service';
import { adminService } from '../../services/admin.service';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/Toast';
import Modal from '../../components/Modal';
import { formatMoney, formatPercent, formatDate } from '../../lib/format';
import { Link } from 'react-router-dom';

const blank = () => ({
  question: '',
  description: '',
  category: '',
  outcomes: ['כן', 'לא'],
  initial_prices: [0.5, 0.5],
  liquidity_b: 100,
  end_date: '',
});

export default function AdminMarkets() {
  const { settings } = useSettings();
  const { push } = useToast();
  const currency = settings?.currency || '₪';
  const [markets, setMarkets] = useState([]);
  const [editing, setEditing] = useState(null);     // either { id, ...patch } for edit, or null
  const [creating, setCreating] = useState(null);   // form state for new market
  const [resolving, setResolving] = useState(null); // market being resolved
  const [resolveIdx, setResolveIdx] = useState(0);

  const load = () => marketsService.list().then((r) => setMarkets(r.markets)).catch(() => {});
  useEffect(() => { load(); }, []);

  function startCreate() {
    setCreating({
      ...blank(),
      category: settings?.categories?.[0] || 'אחר',
    });
  }

  function updateOutcome(idx, val, source) {
    setCreating((c) => {
      const outcomes = c.outcomes.slice();
      outcomes[idx] = val;
      return { ...c, outcomes };
    });
  }
  function updatePrice(idx, val) {
    setCreating((c) => {
      const initial_prices = c.initial_prices.slice();
      initial_prices[idx] = parseFloat(val) || 0;
      return { ...c, initial_prices };
    });
  }
  function addOutcome() {
    setCreating((c) => ({
      ...c,
      outcomes: [...c.outcomes, ''],
      initial_prices: [...c.initial_prices, 0.1],
    }));
  }
  function removeOutcome(idx) {
    setCreating((c) => {
      const outcomes = c.outcomes.filter((_, i) => i !== idx);
      const initial_prices = c.initial_prices.filter((_, i) => i !== idx);
      return { ...c, outcomes, initial_prices };
    });
  }

  async function submitCreate() {
    try {
      // normalize prices: sum to 1
      const sum = creating.initial_prices.reduce((a, b) => a + b, 0) || 1;
      const norm = creating.initial_prices.map((p) => p / sum);
      await adminService.createMarket({ ...creating, initial_prices: norm });
      push('השוק נוצר', 'success');
      setCreating(null);
      load();
    } catch (e) {
      push(e.message, 'error');
    }
  }

  async function submitEdit() {
    try {
      const { id, question, description, category, end_date, status } = editing;
      await adminService.updateMarket(id, { question, description, category, end_date, status });
      push('עודכן', 'success');
      setEditing(null);
      load();
    } catch (e) { push(e.message, 'error'); }
  }

  async function deleteMarket(m) {
    if (!confirm(`למחוק את "${m.question}"?`)) return;
    try {
      await adminService.deleteMarket(m.id);
      push('נמחק', 'success');
      load();
    } catch (e) { push(e.message, 'error'); }
  }

  async function submitResolve() {
    try {
      await adminService.resolveMarket(resolving.id, resolveIdx);
      push(`השוק נסגר עם תוצאה: ${resolving.outcomes[resolveIdx]}`, 'success');
      setResolving(null);
      load();
    } catch (e) { push(e.message, 'error'); }
  }

  return (
    <div>
      <div className="card-header">
        <h1 style={{ margin: 0 }}>ניהול שווקים</h1>
        <button className="btn btn-primary" onClick={startCreate}>+ צור שוק חדש</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>שאלה</th>
              <th>קטגוריה</th>
              <th>תוצאות</th>
              <th>סטטוס</th>
              <th className="num">מחזור</th>
              <th>סיום</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {markets.map((m) => (
              <tr key={m.id}>
                <td><Link to={`/market/${m.id}`}>{m.question}</Link></td>
                <td>{m.category}</td>
                <td>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {m.outcomes.map((o, i) => `${o} (${formatPercent(m.prices[i])})`).join(' · ')}
                  </div>
                </td>
                <td><span className={`pill pill-${m.status}`}>{m.status === 'open' ? 'פעיל' : m.status === 'resolved' ? 'נסגר' : 'סגור'}</span></td>
                <td className="num">{formatMoney(m.total_volume, currency)}</td>
                <td>{formatDate(m.end_date)}</td>
                <td>
                  <div className="row" style={{ gap: 4 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => setEditing({ ...m })}>ערוך</button>
                    {m.status !== 'resolved' && (
                      <button className="btn btn-sm btn-success" onClick={() => { setResolving(m); setResolveIdx(0); }}>סגור עם תוצאה</button>
                    )}
                    <button className="btn btn-sm btn-danger" onClick={() => deleteMarket(m)}>מחק</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      <Modal
        open={!!creating}
        onClose={() => setCreating(null)}
        title="צור שוק חדש"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setCreating(null)}>ביטול</button>
            <button className="btn btn-primary" onClick={submitCreate}>צור</button>
          </>
        }
      >
        {creating && (
          <div>
            <div className="field">
              <label className="field-label">שאלה</label>
              <input className="input" value={creating.question}
                     onChange={(e) => setCreating({ ...creating, question: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">תיאור / מקור פתרון</label>
              <textarea className="textarea" value={creating.description}
                        onChange={(e) => setCreating({ ...creating, description: e.target.value })} />
            </div>
            <div className="field-row cols-2">
              <div className="field">
                <label className="field-label">קטגוריה</label>
                <select className="select" value={creating.category}
                        onChange={(e) => setCreating({ ...creating, category: e.target.value })}>
                  {(settings?.categories || ['אחר']).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="field-label">תאריך סיום</label>
                <input className="input" type="date" value={creating.end_date}
                       onChange={(e) => setCreating({ ...creating, end_date: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">פרמטר נזילות (b) — גבוה יותר = פחות תזוזת מחיר לעסקה</label>
              <input className="input" type="number" min="10" step="10" value={creating.liquidity_b}
                     onChange={(e) => setCreating({ ...creating, liquidity_b: parseFloat(e.target.value) || 100 })} />
            </div>

            <div className="field">
              <label className="field-label">תוצאות + הסתברות התחלתית (יקובע פרופורציונלית)</label>
              <div className="col">
                {creating.outcomes.map((o, i) => (
                  <div key={i} className="row" style={{ gap: 8 }}>
                    <input className="input" value={o}
                           placeholder={`תוצאה ${i + 1}`}
                           onChange={(e) => updateOutcome(i, e.target.value)}
                           style={{ flex: 1 }} />
                    <input className="input" type="number" min="0" max="1" step="0.01"
                           value={creating.initial_prices[i]}
                           onChange={(e) => updatePrice(i, e.target.value)}
                           style={{ width: 100 }} />
                    {creating.outcomes.length > 2 && (
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => removeOutcome(i)}>✕</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-ghost" onClick={addOutcome}>+ הוסף תוצאה</button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="ערוך שוק"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>ביטול</button>
            <button className="btn btn-primary" onClick={submitEdit}>שמור</button>
          </>
        }
      >
        {editing && (
          <div>
            <div className="field">
              <label className="field-label">שאלה</label>
              <input className="input" value={editing.question}
                     onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">תיאור</label>
              <textarea className="textarea" value={editing.description || ''}
                        onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div className="field-row cols-3">
              <div className="field">
                <label className="field-label">קטגוריה</label>
                <input className="input" value={editing.category || ''}
                       onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div className="field">
                <label className="field-label">תאריך סיום</label>
                <input className="input" type="date" value={editing.end_date || ''}
                       onChange={(e) => setEditing({ ...editing, end_date: e.target.value })} />
              </div>
              <div className="field">
                <label className="field-label">סטטוס</label>
                <select className="select" value={editing.status}
                        onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                  <option value="open">פעיל</option>
                  <option value="closed">סגור למסחר</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Resolve modal */}
      <Modal
        open={!!resolving}
        onClose={() => setResolving(null)}
        title="סגירת שוק עם תוצאה"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setResolving(null)}>ביטול</button>
            <button className="btn btn-success" onClick={submitResolve}>אשר סגירה</button>
          </>
        }
      >
        {resolving && (
          <div>
            <p>בחר את התוצאה שהתממשה. כל מי שמחזיק סיכויים על התוצאה הזו יקבל 1{currency} לכל סיכוי. השאר יאבדו את ההשקעה.</p>
            <div className="col">
              {resolving.outcomes.map((o, i) => (
                <label key={i} className={`outcome-card ${resolveIdx === i ? 'selected' : ''}`} style={{ cursor: 'pointer' }}>
                  <input type="radio" name="resolve" value={i}
                         checked={resolveIdx === i}
                         onChange={() => setResolveIdx(i)}
                         style={{ marginLeft: 8 }} />
                  <span className="outcome-card-name">{o}</span>
                  <span className="outcome-card-pct">{formatPercent(resolving.prices[i])}</span>
                </label>
              ))}
            </div>
            <div className="explainer mt-4">
              <strong>שימו לב:</strong> פעולה זו בלתי הפיכה. כל הפוזיציות בשוק זה יסולקו ויומחקו.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
