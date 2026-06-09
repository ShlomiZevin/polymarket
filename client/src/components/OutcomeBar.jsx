import React from 'react';
import { formatPercent } from '../lib/format';

export default function OutcomeBar({ label, probability }) {
  const pct = Math.max(0, Math.min(1, probability));
  return (
    <div className="prob-bar-container">
      <div className="prob-bar-label" title={label}>{label}</div>
      <div className="prob-bar-track">
        <div className="prob-bar-fill" style={{ width: `${pct * 100}%` }} />
      </div>
      <div className="prob-bar-pct">{formatPercent(pct, 0)}</div>
    </div>
  );
}
