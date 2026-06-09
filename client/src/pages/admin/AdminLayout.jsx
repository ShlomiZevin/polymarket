import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="heading">ניהול</div>
        <NavLink to="markets" className={({ isActive }) => isActive ? 'active' : ''}>שווקים</NavLink>
        <NavLink to="users" className={({ isActive }) => isActive ? 'active' : ''}>משתמשים</NavLink>
        <NavLink to="settings" className={({ isActive }) => isActive ? 'active' : ''}>הגדרות אתר</NavLink>
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
