import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { alerts as mockAlerts } from '../data/mockData';

const titles = {
  '/dashboard': { title: '📊 Smart Dashboard', sub: 'Real-time sales overview' },
  '/prediction': { title: '🤖 Sales Prediction', sub: 'ML-powered forecasting' },
  '/demand': { title: '📦 Demand Forecasting', sub: 'Product demand intelligence' },
  '/insights': { title: '🧠 Automated Insights', sub: 'AI-generated business insights' },

  '/alerts': { title: '⚠️ Alert System', sub: 'Real-time notifications' },
  '/customers': { title: '👥 Customer Analytics', sub: 'Customer behaviour analysis' },
  '/inventory': { title: '📦 Inventory Analytics', sub: 'Stock management insights' },
  '/whatif': { title: '🧪 What-if Analysis', sub: 'Simulation & scenario modeling' },
  '/health': { title: '📈 Business Health Score', sub: 'Overall business performance' },
  '/admin': { title: '🛡️ Admin Panel', sub: 'User management' },
  '/stock': { title: '📦 Stock Management', sub: 'Import & track live inventory' },
  '/shop': { title: '🛒 Shop', sub: 'Browse and purchase products' },
  '/customer-orders': { title: '👥 Customer Orders', sub: 'Purchase history & spending' },
  '/settings': { title: '⚙️ Settings', sub: 'Preferences & Configurations' },
};

export default function Topbar({ onMenuClick }) {
  const { analyzedData, inventoryData } = useData();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  const titlesAdmin = {
    '/dashboard': { title: '📊 Smart Dashboard', sub: 'Real-time sales overview' },
    ...titles
  };
  const titlesCustomer = {
    '/dashboard': { title: '🏠 My Dashboard', sub: 'Products & your orders' },
    '/shop':     { title: '🛒 Shop', sub: 'Browse and purchase products' },
    '/settings': { title: '⚙️ Settings', sub: 'Preferences & Configurations' },
  };

  const pageMap = isAdmin ? titlesAdmin : titlesCustomer;
  const { title, sub } = pageMap[location.pathname] || { title: 'Optivio', sub: '' };
  const [showNotif, setShowNotif] = useState(false);
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('optivio_theme') || 'light');
  const [dynamicAlerts, setDynamicAlerts] = useState([]);

  useEffect(() => {
    let newAlerts = [];
    if (inventoryData) {
      inventoryData.forEach(item => {
        if (item.status === 'out') newAlerts.push({ id: `inv-out-${item.id}`, type: 'danger', icon: '🚨', title: 'Out of Stock!', desc: `${item.name} is out.`, time: 'Just now' });
        else if (item.status === 'low') newAlerts.push({ id: `inv-low-${item.id}`, type: 'warning', icon: '⚠️', title: 'Low Stock', desc: `${item.name} is low.`, time: '5m ago' });
      });
    }
    if (analyzedData && analyzedData.totalRevenue > 500000) {
      newAlerts.push({ id: 'rev-high', type: 'success', icon: '💰', title: 'Revenue Milestone!', desc: `Reached ₹5L!`, time: '1h ago' });
    }
    setDynamicAlerts(newAlerts.length > 0 ? newAlerts : mockAlerts.slice(0, 3));
  }, [inventoryData, analyzedData]);

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
    localStorage.setItem('optivio_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowNotif(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const now = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="nav-toggle-btn" onClick={onMenuClick}>
          ☰
        </button>
        <div>
          <div className="page-title">{title}</div>
          <div className="breadcrumb">
            <span className="hidden-mobile">{sub} &nbsp;·&nbsp; </span>
            {now}
          </div>
        </div>
      </div>
      <div className="topbar-right" ref={ref} style={{ position: 'relative' }}>
        <div className="topbar-btn notification-dot" onClick={() => setShowNotif(!showNotif)} style={{ cursor: 'pointer' }}>
          🔔
        </div>
        <div className="topbar-btn" onClick={toggleTheme} style={{ cursor: 'pointer' }} title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </div>
        <div className="topbar-btn" onClick={() => navigate('/settings')} style={{ cursor: 'pointer' }} title="Settings">
          ⚙️
        </div>

        <AnimatePresence>
          {showNotif && (
            <motion.div 
              className="notif-panel" 
              initial={{ opacity: 0, scale: 0.95, y: -10 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: -10 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="notif-header">
                <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
                <span style={{ fontSize: 12, color: 'var(--accent-primary)', cursor: 'pointer' }}>Mark all read</span>
              </div>
              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {dynamicAlerts.length > 0 ? dynamicAlerts.map(a => (
                  <div className="notif-item" key={a.id} onClick={() => { setShowNotif(false); navigate('/alerts'); }}>
                    <div className={`notif-dot ${a.type === 'danger' ? 'red' : a.type === 'warning' ? 'orange' : 'green'}`} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{a.icon}</span> <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{a.title}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.desc}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{a.time}</div>
                    </div>
                  </div>
                )) : (
                  <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    📭 No new notifications
                  </div>
                )}
              </div>
              <div className="notif-footer" style={{ padding: '12px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => { setShowNotif(false); navigate('/alerts'); }}
                >
                  See all alerts
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
