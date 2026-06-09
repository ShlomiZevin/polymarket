import React, { useEffect, useMemo, useState } from 'react';
import { marketsService } from '../services/markets.service';
import { useSettings } from '../context/SettingsContext';
import MarketCard from '../components/MarketCard';

export default function Markets() {
  const { settings } = useSettings();
  const [markets, setMarkets] = useState(null);
  const [category, setCategory] = useState('הכל');
  const [search, setSearch] = useState('');

  useEffect(() => {
    marketsService.list().then((r) => setMarkets(r.markets)).catch(() => setMarkets([]));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(['הכל']);
    (markets || []).forEach((m) => m.category && set.add(m.category));
    (settings?.categories || []).forEach((c) => set.add(c));
    return Array.from(set);
  }, [markets, settings]);

  const filtered = useMemo(() => {
    let arr = markets || [];
    if (category !== 'הכל') arr = arr.filter((m) => m.category === category);
    if (search) {
      const q = search.toLowerCase();
      arr = arr.filter((m) => m.question.toLowerCase().includes(q));
    }
    return arr;
  }, [markets, category, search]);

  return (
    <div>
      <section className="hero">
        <h1>{settings?.heroTitle || 'תחזיות בכסף אמיתי'}</h1>
        <p>{settings?.heroSubtitle || 'בחר שאלה, תחזית את התשובה, וקנה "הסיכוי" שלך. אם צדקת – הרווחת.'}</p>
      </section>

      <div className="row-between section">
        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              className={`filter-chip ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          className="input"
          style={{ maxWidth: 240 }}
          placeholder="חיפוש בשאלות..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {markets === null ? (
        <div className="markets-grid">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <div className="icon">🎯</div>
          <div>אין שווקים תואמים. נסה קטגוריה אחרת או חיפוש אחר.</div>
        </div>
      ) : (
        <div className="markets-grid">
          {filtered.map((m) => <MarketCard key={m.id} market={m} />)}
        </div>
      )}
    </div>
  );
}
