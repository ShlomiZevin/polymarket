import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/Toast';

export default function AdminSettings() {
  const { settings, refresh } = useSettings();
  const { push } = useToast();
  const [form, setForm] = useState(null);

  useEffect(() => { if (settings) setForm({ ...settings }); }, [settings]);

  if (!form) return null;

  function set(key, value) { setForm((f) => ({ ...f, [key]: value })); }

  async function save() {
    try {
      const patch = { ...form };
      if (typeof patch.categories === 'string') {
        patch.categories = patch.categories.split(',').map((s) => s.trim()).filter(Boolean);
      }
      patch.defaultStartingBalance = parseFloat(patch.defaultStartingBalance);
      await adminService.updateSettings(patch);
      await refresh();
      push('ההגדרות נשמרו', 'success');
    } catch (e) { push(e.message, 'error'); }
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>הגדרות אתר</h1>
      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>
          כל ההגדרות משפיעות מיד על האתר — שם, כותרת, צבע ראשי, יתרה התחלתית, קטגוריות, ועוד.
        </p>

        <div className="field-row cols-2">
          <div className="field">
            <label className="field-label">שם האתר</label>
            <input className="input" value={form.siteName || ''} onChange={(e) => set('siteName', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">סלוגן</label>
            <input className="input" value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label className="field-label">כותרת ראשית (Hero)</label>
          <input className="input" value={form.heroTitle || ''} onChange={(e) => set('heroTitle', e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label">כותרת משנה (Hero)</label>
          <textarea className="textarea" value={form.heroSubtitle || ''} onChange={(e) => set('heroSubtitle', e.target.value)} />
        </div>

        <div className="field-row cols-3">
          <div className="field">
            <label className="field-label">מטבע</label>
            <input className="input" value={form.currency || ''} onChange={(e) => set('currency', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">צבע ראשי</label>
            <input className="input" type="color" value={form.primaryColor || '#3b82f6'} onChange={(e) => set('primaryColor', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">יתרה התחלתית למשתמש חדש</label>
            <input className="input" type="number" value={form.defaultStartingBalance || 0} onChange={(e) => set('defaultStartingBalance', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label className="field-label">קטגוריות (מופרדות בפסיק)</label>
          <input
            className="input"
            value={Array.isArray(form.categories) ? form.categories.join(', ') : (form.categories || '')}
            onChange={(e) => set('categories', e.target.value)}
          />
        </div>

        <div className="field-row cols-2">
          <div className="field">
            <label className="field-label">הרשמת משתמשים חדשים</label>
            <select className="select" value={form.allowRegistration ? '1' : '0'} onChange={(e) => set('allowRegistration', e.target.value === '1')}>
              <option value="1">פתוחה</option>
              <option value="0">סגורה</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">לוח מובילים</label>
            <select className="select" value={form.showLeaderboard ? '1' : '0'} onChange={(e) => set('showLeaderboard', e.target.value === '1')}>
              <option value="1">מוצג</option>
              <option value="0">מוסתר</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary btn-lg mt-4" onClick={save}>שמור</button>
      </div>
    </div>
  );
}
