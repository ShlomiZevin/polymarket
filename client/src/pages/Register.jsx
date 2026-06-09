import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatMoney } from '../lib/format';

export default function Register() {
  const { register } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await register({ username, password, displayName });
      navigate('/');
    } catch (err) {
      setError(err.message || 'שגיאה');
    } finally {
      setBusy(false);
    }
  }

  if (settings && settings.allowRegistration === false) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>הרשמה סגורה</h1>
          <p className="subtitle">מנהל המערכת השבית כרגע הרשמת משתמשים חדשים.</p>
          <Link to="/login" className="btn btn-primary btn-block">לדף ההתחברות</Link>
        </div>
      </div>
    );
  }

  const startingBalance = settings?.defaultStartingBalance || 1000;
  const currency = settings?.currency || '₪';

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>צור חשבון</h1>
        <p className="subtitle">קבל {formatMoney(startingBalance, currency)} בכסף דמו והתחל לקנות סיכויים</p>
        <form onSubmit={submit}>
          <div className="field">
            <label className="field-label">שם משתמש (לכניסה)</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label className="field-label">שם מלא (להצגה)</label>
            <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">סיסמה</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary btn-block btn-lg mt-4" disabled={busy}>
            {busy ? '...' : 'הרשם וקבל ' + formatMoney(startingBalance, currency)}
          </button>
        </form>
        <div className="footer-link">
          כבר יש לך חשבון? <Link to="/login">התחבר</Link>
        </div>
      </div>
    </div>
  );
}
