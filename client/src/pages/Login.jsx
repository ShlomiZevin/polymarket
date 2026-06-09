import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const u = await login({ username, password });
      navigate(u.is_admin ? '/admin' : '/');
    } catch (err) {
      setError(err.message || 'שגיאה');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>התחברות</h1>
        <p className="subtitle">היכנס לחשבון שלך כדי לקנות סיכויים</p>
        <form onSubmit={submit}>
          <div className="field">
            <label className="field-label">שם משתמש</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label className="field-label">סיסמה</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary btn-block btn-lg mt-4" disabled={busy}>
            {busy ? '...' : 'התחבר'}
          </button>
        </form>
        <div className="footer-link">
          אין לך חשבון? <Link to="/register">הרשם עכשיו</Link>
        </div>
        <div className="explainer mt-4">
          <strong>דמו:</strong> admin / admin123 (מנהל), demo / user1234 (משתמש רגיל)
        </div>
      </div>
    </div>
  );
}
