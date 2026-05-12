import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Cpu, Wrench, ClipboardList, Calendar,
  Users, BarChart2, LogOut, Menu, X, ChevronDown, Sun, Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { path: '/machines', label: 'Machines', icon: Cpu },
  { path: '/points-maintenance', label: 'Points maint.', icon: Wrench },
  { path: '/interventions', label: 'Interventions', icon: ClipboardList },
  { path: '/planning', label: 'Planning', icon: Calendar },
  { path: '/techniciens', label: 'Techniciens', icon: Users },
  { path: '/rapports', label: 'Rapports', icon: BarChart2 },
];

const ROLE_LABELS = {
  ADMIN: 'Administrateur',
  RESPONSABLE_MAINTENANCE: 'Responsable',
  CHEF_EQUIPE: "Chef d'equipe",
  TECHNICIEN: 'Technicien',
};

/* Professional gear-wrench SVG logo */
function GmppLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="logo-svg">
      <rect width="40" height="40" rx="10" fill="var(--accent)" />
      {/* Gear outer ring */}
      <circle cx="20" cy="20" r="9" stroke="white" strokeWidth="2.2" fill="none" />
      <circle cx="20" cy="20" r="4.5" stroke="white" strokeWidth="2" fill="none" />
      {/* Gear teeth */}
      {[0,45,90,135,180,225,270,315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 20 + Math.cos(rad) * 9;
        const y1 = 20 + Math.sin(rad) * 9;
        const x2 = 20 + Math.cos(rad) * 12;
        const y2 = 20 + Math.sin(rad) * 12;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="2.5" strokeLinecap="round" />;
      })}
    </svg>
  );
}

export default function Layout({ children }) {
  const { user, logout, theme, toggleTheme } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <div className={`app-layout ${collapsed ? 'app-layout-collapsed' : ''}`}>
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Header */}
        <div className="sidebar-header" style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <GmppLogo size={collapsed ? 30 : 34} />
          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 0.5, color: 'var(--text-primary)' }}>GMPP</div>
              <div style={{ fontSize: 9.5, color: 'var(--text-muted)', letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 1 }}>Maintenance Pro</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{ marginLeft: collapsed ? 'auto' : 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6, borderRadius: 6, flexShrink: 0 }}
          >
            {collapsed ? <Menu size={15} /> : <X size={15} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer: theme toggle + user */}
        <div className="sidebar-footer">
          {/* Theme toggle row */}
          <div style={{ display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end', marginBottom: 10 }}>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

          {/* User info */}
          {!collapsed ? (
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 8, cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 13 }}>{user?.name?.[0] || '?'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ROLE_LABELS[user?.role] || user?.role}</div>
                </div>
                <ChevronDown size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              </div>
              {userMenuOpen && (
                <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: 4, boxShadow: 'var(--shadow)', zIndex: 100 }}>
                  <button
                    onClick={logout}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 10px', borderRadius: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 13 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <LogOut size={14} /> Se deconnecter
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={logout} style={{ width: '100%', padding: '10px 0', display: 'flex', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="Se deconnecter">
              <LogOut size={17} />
            </button>
          )}
        </div>
      </aside>

      <main className="main-content">
        <div className="content-inner">{children}</div>
      </main>
    </div>
  );
}
