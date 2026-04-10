import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { alerts } from '../data/mockData';

// ─── Admin Primary Nav ────────────────────────────────────────────────────────
const adminPrimaryNav = [
  { path: '/dashboard',  icon: '📊', label: 'Smart Dashboard' },
  { path: '/demand',     icon: '📦', label: 'Demand Forecasting' },
  { path: '/customers',  icon: '👥', label: 'Customer Analytics' },
  { path: '/inventory',  icon: '📦', label: 'Inventory Analytics' },
];

// ─── Admin Secondary Nav (collapsible) ───────────────────────────────────────
const adminSecondaryNav = [
  {
    group: 'Insights & Health',
    icon: '🧠',
    items: [
      { path: '/insights', icon: '🧠', label: 'Automated Insights' },
      { path: '/health',   icon: '📈', label: 'Business Health' },
      { path: '/alerts',   icon: '⚠️', label: 'Alert System', badge: alerts.filter(a => a.type === 'danger').length },
    ],
  },
  {
    group: 'Intelligence Tools',
    icon: '🤖',
    items: [
      { path: '/prediction', icon: '🤖', label: 'Sales Prediction' },
      { path: '/whatif',     icon: '🧪', label: 'What-if Analysis' },
    ],
  },
];

// ─── Customer Nav (only 2 items) ──────────────────────────────────────────────
const customerNav = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/shop',      icon: '🛒', label: 'Shop' },
];

// ─── NavItem ─────────────────────────────────────────────────────────────────
function NavItem({ item, accentColor = 'var(--accent-primary)', accentGrad = 'var(--gradient-primary)' }) {
  const location = useLocation();
  const isActive = location.pathname.startsWith(item.path);
  return (
    <NavLink to={item.path} className="nav-item" style={{ position: 'relative' }}>
      {isActive && (
        <motion.div layoutId="sidebarActiveBg" transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{ position: 'absolute', inset: 0, background: 'rgba(59,130,246,0.1)', boxShadow: 'inset 0 0 0 1px rgba(59,130,246,0.25)', borderRadius: 'var(--radius-sm)', zIndex: 0 }} />
      )}
      {isActive && (
        <motion.div layoutId="sidebarActiveLine" transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{ position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 3, background: accentGrad, borderRadius: '0 2px 2px 0', zIndex: 1 }} />
      )}
      <span style={{ fontSize: 16, zIndex: 2, filter: isActive ? 'none' : 'grayscale(0.8)' }}>{item.icon}</span>
      <span style={{ zIndex: 2, flex: 1, color: isActive ? accentColor : 'var(--text-secondary)', fontWeight: isActive ? 600 : 500, transition: 'color 0.2s' }}>
        {item.label}
      </span>
      {item.badge > 0 && <span className="nav-badge" style={{ zIndex: 2 }}>{item.badge}</span>}
    </NavLink>
  );
}

// ─── CollapseGroup ────────────────────────────────────────────────────────────
function CollapseGroup({ group, defaultOpen = false, accentColor, accentGrad }) {
  const [open, setOpen] = useState(defaultOpen);
  const location = useLocation();
  const hasActive = group.items.some(i => location.pathname.startsWith(i.path));
  return (
    <div className="collapse-group" style={{ marginBottom: 4 }}>
      <button className={`collapse-header${hasActive ? ' collapse-header--active' : ''}`} onClick={() => setOpen(o => !o)}>
        <span style={{ fontSize: 15 }}>{group.icon}</span>
        <span style={{ flex: 1, textAlign: 'left', fontSize: 13, fontWeight: 600 }}>{group.group}</span>
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 12, color: 'var(--text-muted)' }}>›</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="content" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: 'easeInOut' }} style={{ overflow: 'hidden' }}>
            <div style={{ paddingLeft: 8, paddingTop: 4 }}>
              {group.items.map(item => <NavItem key={item.path} item={item} accentColor={accentColor} accentGrad={accentGrad} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  // Theme for admin vs customer
  const accentColor = isAdmin ? 'var(--accent-primary)' : '#0d9488';
  const accentGrad  = isAdmin ? 'var(--gradient-primary)' : 'linear-gradient(135deg, #0d9488, #0ea5e9)';
  const borderColor = isAdmin ? 'rgba(59,130,246,0.3)' : 'rgba(13,148,136,0.3)';
  const logoGlow    = isAdmin ? '0 0 20px rgba(59,130,246,0.3)' : '0 0 20px rgba(13,148,136,0.3)';

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out from Optivio?')) logout();
  };

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`} style={{ borderRight: `1px solid ${borderColor}` }}>
      {/* Logo */}
      <div className="sidebar-logo">
        <img src="/OptivioLogo.png" alt="Optivio" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'contain', boxShadow: logoGlow }} />
        <div style={{ flex: 1 }}>
          <div className="logo-text">Opti<span style={{ color: accentColor }}>vio</span></div>
          <div style={{ fontSize: 11, color: accentColor, fontWeight: 600 }}>
            {isAdmin ? '🛡️ Admin Portal' : '🛒 Customer Portal'}
          </div>
        </div>
        <button className="nav-toggle-btn" onClick={onClose} style={{ fontSize: 20, width: 36, height: 36, borderRadius: 10 }}>✕</button>
      </div>

      <nav className="sidebar-nav">
        {/* ── CUSTOMER: simple 2-item nav ─────────────────────────────────── */}
        {!isAdmin && (
          <div className="nav-section">
            <div className="nav-section-title" style={{ color: '#0d9488' }}>My Account</div>
            {customerNav.map(item => (
              <NavItem key={item.path} item={item} accentColor={accentColor} accentGrad={accentGrad} />
            ))}
          </div>
        )}

        {/* ── ADMIN: full nav ──────────────────────────────────────────────── */}
        {isAdmin && (
          <>
            <div className="nav-section">
              <div className="nav-section-title">Main</div>
              {adminPrimaryNav.map(item => (
                <NavItem key={item.path} item={item} accentColor={accentColor} accentGrad={accentGrad} />
              ))}
            </div>

            <div className="nav-divider"><span>More Tools</span></div>

            <div className="nav-section" style={{ marginBottom: 0 }}>
              {adminSecondaryNav.map(group => {
                const hasActive = group.items.some(i => location.pathname.startsWith(i.path));
                return (
                  <CollapseGroup key={group.group} group={group} defaultOpen={hasActive} accentColor={accentColor} accentGrad={accentGrad} />
                );
              })}
            </div>

            {/* Admin Tools */}
            <CollapseGroup
              group={{
                group: 'Administration',
                icon: '🛡️',
                items: [
                  { path: '/admin',           icon: '🛡️', label: 'Admin Panel' },
                  { path: '/stock',           icon: '📦', label: 'Stock Management' },
                  { path: '/customer-orders', icon: '👥', label: 'Customer Orders' },
                ],
              }}
              accentColor={accentColor} accentGrad={accentGrad}
            />

            {/* Shop — last in admin nav */}
            <div className="nav-divider"><span>Store</span></div>
            <div className="nav-section">
              <NavItem item={{ path: '/shop', icon: '🛒', label: 'Shop Preview' }} accentColor={accentColor} accentGrad={accentGrad} />
            </div>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="user-card" onClick={handleLogout} title="Click to logout" style={{ borderColor, position: 'relative', overflow: 'hidden' }}>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 10 }}>
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', border: `1px solid ${accentColor}` }} />
            ) : (
              <div className="user-avatar" style={{ background: accentGrad }}>{user?.name?.[0] || 'U'}</div>
            )}
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role" style={{ color: accentColor }}>
                {isAdmin ? '🛡️ Administrator' : '🛒 Customer'}
              </div>
            </div>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>↩</span>
          </motion.div>
        </div>
      </div>
    </aside>
  );
}
