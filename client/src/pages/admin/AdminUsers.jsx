import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/Toast';
import { formatMoney, formatDateTime } from '../../lib/format';

export default function AdminUsers() {
  const { settings } = useSettings();
  const { push } = useToast();
  const currency = settings?.currency || '₪';
  const [users, setUsers] = useState([]);

  const load = () => adminService.listUsers().then((r) => setUsers(r.users)).catch(() => {});
  useEffect(() => { load(); }, []);

  async function adjust(u) {
    const v = prompt(`כמה ${currency} להוסיף/להוריד למשתמש ${u.username}? (מספר שלילי = הורדה)`);
    if (v === null) return;
    const delta = parseFloat(v);
    if (!Number.isFinite(delta)) { push('מספר לא תקף', 'error'); return; }
    try {
      await adminService.adjustBalance(u.id, delta);
      push('עודכן', 'success');
      load();
    } catch (e) { push(e.message, 'error'); }
  }
  async function toggleAdmin(u) {
    try {
      await adminService.setAdmin(u.id, !u.is_admin);
      push('עודכן', 'success');
      load();
    } catch (e) { push(e.message, 'error'); }
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>משתמשים</h1>
      <div className="card">
        <table className="table">
          <thead>
            <tr><th>שם משתמש</th><th>שם להצגה</th><th className="num">יתרה</th><th>תפקיד</th><th>נוצר ב</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.display_name}</td>
                <td className="num">{formatMoney(u.balance, currency)}</td>
                <td>{u.is_admin ? <span className="pill pill-open">מנהל</span> : <span className="muted">משתמש</span>}</td>
                <td>{formatDateTime(u.created_at)}</td>
                <td>
                  <div className="row" style={{ gap: 4 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => adjust(u)}>שנה יתרה</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => toggleAdmin(u)}>
                      {u.is_admin ? 'הסר ניהול' : 'הפוך למנהל'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
