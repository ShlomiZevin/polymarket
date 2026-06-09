import React from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { formatMoney } from '../lib/format';

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const siteName = settings?.siteName || 'מרקטס';
  const currency = settings?.currency || '₪';

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">{siteName.slice(0, 1)}</span>
            <span>{siteName}</span>
          </Link>
          <nav className="nav">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              שווקים
            </NavLink>
            {user && (
              <NavLink to="/portfolio" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                התיק שלי
              </NavLink>
            )}
            {user?.is_admin && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                ניהול
              </NavLink>
            )}
          </nav>
          <div className="header-spacer" />
          <div className="header-actions">
            {user && (
              <span className="balance-pill" title="היתרה שלך">
                <span className="dot" />
                {formatMoney(user.balance, currency)}
              </span>
            )}
            <button className="btn btn-icon" onClick={toggle} title="החלף ערכת נושא">
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            {user ? (
              <>
                <span className="muted" style={{ fontSize: 13 }}>שלום, {user.display_name || user.username}</span>
                <button className="btn btn-sm btn-ghost" onClick={() => { logout(); navigate('/'); }}>
                  התנתק
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm btn-ghost">התחבר</Link>
                <Link to="/register" className="btn btn-sm btn-primary">הרשמה</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        {siteName} · {settings?.tagline || 'שוק תחזיות בעברית'} · נבנה לדמו · אין כסף אמיתי
      </footer>
    </div>
  );
}
