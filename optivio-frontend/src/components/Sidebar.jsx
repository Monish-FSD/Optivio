import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { alerts } from '../data/mockData';

const navItems = [
  { group: 'Overview', items: [
    { path: '/dashboard', icon: '📊', label: 'Smart Dashboard' },
    { path: '/insights', icon: '🧠', label: 'Automated Insights' },
    { path: '/health', icon: '📈', label: 'Business Health' },
  ]},
  { group: 'Analytics', items: [
    { path: '/customers', icon: '👥', label: 'Customer Analytics' },
    { path: '/inventory', icon: '📦', label: 'Inventory Analytics' },
    { path: '/alerts', icon: '⚠️', label: 'Alert System', badge: alerts.filter(a=>a.type==='danger').length },
  ]},
  { group: 'Intelligence', items: [
    { path: '/prediction', icon: '🤖', label: 'Sales Prediction' },
    { path: '/demand', icon: '📦', label: 'Demand Forecasting' },
    { path: '/whatif', icon: '🧪', label: 'What-if Analysis' },
    { path: '/chatbot', icon: '💬', label: 'AI Chatbot' },
  ]},
];

const adminNav = [
  { path: '/admin', icon: '🛡️', label: 'Admin Panel' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <img src="/OptivioLogo.png" alt="Optivio" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'contain' }} />
        <div style={{ flex: 1 }}>
          <div className="logo-text">Opti<span>vio</span></div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sales Intelligence</div>
        </div>
        <button className="nav-toggle-btn" onClick={onClose} style={{ fontSize: 20, width: 36, height: 36, borderRadius: 10 }}>
          ✕
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(group => (
          <div className="nav-section" key={group.group}>
            <div className="nav-section-title">{group.group}</div>
            {group.items.map(item => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className="nav-item"
                  style={{ position: 'relative' }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveBg"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{
                        position: 'absolute', inset: 0,
                        background: 'rgba(59, 130, 246, 0.1)',
                        boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0.25)',
                        borderRadius: 'var(--radius-sm)', zIndex: 0
                      }}
                    />
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveLine"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{
                        position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 3,
                        background: 'var(--gradient-primary)', borderRadius: '0 2px 2px 0', zIndex: 1
                      }}
                    />
                  )}
                  <span style={{ fontSize: 16, zIndex: 2, filter: isActive ? 'none' : 'grayscale(0.8)' }}>
                    {item.icon}
                  </span>
                  <span style={{ zIndex: 2, color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 600 : 500, transition: 'color 0.2s' }}>
                    {item.label}
                  </span>
                  {item.badge > 0 && <span className="nav-badge" style={{ zIndex: 2 }}>{item.badge}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}

        {user?.role === 'admin' && (
          <div className="nav-section">
            <div className="nav-section-title">Admin</div>
            {adminNav.map(item => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <NavLink key={item.path} to={item.path} className="nav-item" style={{ position: 'relative' }}>
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveBg"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{
                        position: 'absolute', inset: 0,
                        background: 'rgba(59, 130, 246, 0.1)',
                        boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0.25)',
                        borderRadius: 'var(--radius-sm)', zIndex: 0
                      }}
                    />
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveLine"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{
                        position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 3,
                        background: 'var(--gradient-primary)', borderRadius: '0 2px 2px 0', zIndex: 1
                      }}
                    />
                  )}
                  <span style={{ fontSize: 16, zIndex: 2 }}>{item.icon}</span>
                  <span style={{ zIndex: 2, color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 600 : 500, transition: 'color 0.2s' }}>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card" onClick={logout} title="Click to logout" style={{ position: 'relative', overflow: 'hidden' }}>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 10 }}>
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--accent-primary)' }} />
            ) : (
              <div className="user-avatar">{user?.name?.[0] || 'U'}</div>
            )}
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role === 'admin' ? '🛡️ Administrator' : '👤 Sales User'}</div>
            </div>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>↩</span>
          </motion.div>
        </div>
      </div>
    </aside>
  );
}
