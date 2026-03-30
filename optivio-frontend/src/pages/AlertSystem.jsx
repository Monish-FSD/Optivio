import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../context/DataContext';

export default function AlertSystem() {
  const { inventoryData, analyzedData } = useData();
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let newAlerts = [];
    
    // Generate from Inventory
    if (inventoryData && inventoryData.length > 0) {
      inventoryData.forEach(item => {
        if (item.status === 'out') {
          newAlerts.push({ id: `inv-out-${item.id}`, type: 'danger', icon: '🚨', title: 'Out of Stock!', desc: `${item.name} (${item.sku}) is completely sold out.`, time: 'Just now' });
        } else if (item.status === 'low') {
          newAlerts.push({ id: `inv-low-${item.id}`, type: 'warning', icon: '⚠️', title: 'Low Stock Alert', desc: `${item.name} is running low (${item.stock} units left).`, time: '5 mins ago' });
        }
      });
    }

    // Generate from Revenue
    if (analyzedData) {
      if (analyzedData.totalRevenue > 500000) {
        newAlerts.push({ id: 'rev-high', type: 'success', icon: '💰', title: 'Revenue Milestone!', desc: `Outstanding! Total revenue has crossed ₹5L Milestone.`, time: '1 hour ago' });
      }
    }

    if (newAlerts.length === 0) {
      setAlerts([]);
    } else {
      setAlerts(newAlerts);
    }
  }, [inventoryData, analyzedData]);

  const dismiss = (id) => setAlerts(a => a.filter(x => x.id !== id));

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.type === filter);

  const counts = {
    danger: alerts.filter(a => a.type === 'danger').length,
    warning: alerts.filter(a => a.type === 'warning').length,
    success: alerts.filter(a => a.type === 'success').length,
    info: alerts.filter(a => a.type === 'info').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div className="grid-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Critical', value: counts.danger, icon: '🚨', color: 'var(--accent-red)', bg: 'rgba(51,65,85,0.1)' },
          { label: 'Warnings', value: counts.warning, icon: '⚠️', color: 'var(--accent-orange)', bg: 'rgba(100,116,139,0.1)' },
          { label: 'Success', value: counts.success, icon: '✅', color: 'var(--accent-green)', bg: 'rgba(13,148,136,0.1)' },
          { label: 'Info', value: counts.info, icon: 'ℹ️', color: 'var(--accent-cyan)', bg: 'rgba(14,165,233,0.1)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', borderColor: s.bg }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: s.color, fontFamily: 'Space Grotesk, sans-serif' }}>{s.value}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.label} Alerts</div>
          </div>
        ))}
      </motion.div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="card-header">
          <div>
            <div className="card-title">⚠️ Live Alert Feed</div>
            <div className="card-subtitle">Threshold-based monitoring — auto-generated</div>
          </div>
          <div className="tab-group">
            {['all', 'danger', 'warning', 'success', 'info'].map(f => (
              <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f}</button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
              ✅ No alerts in this category
            </div>
          )}
          {filtered.map(a => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              className={`alert-card ${a.type}`}
            >
              <div className="alert-icon">{a.icon}</div>
              <div style={{ flex: 1 }}>
                <div className="alert-title">{a.title}</div>
                <div className="alert-desc">{a.desc}</div>
                <div className="alert-time">{a.time}</div>
              </div>
              <button
                onClick={() => dismiss(a.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18, padding: 4 }}
                title="Dismiss"
              >✕</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Alert Rules */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>⚙️ Alert Thresholds</div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr><th>Alert Type</th><th>Condition</th><th>Threshold</th><th>Status</th></tr></thead>
            <tbody>
              {[
                { type: 'Sales Drop Alert', condition: 'Monthly sales < threshold', val: '₹40,000', status: 'Active' },
                { type: 'High Spike Alert', condition: 'Monthly growth > threshold', val: '+30%', status: 'Active' },
                { type: 'Low Stock Alert', condition: 'Stock < min threshold', val: '50 units', status: 'Active' },
                { type: 'Out-of-Stock Risk', condition: 'Days remaining < limit', val: '< 5 days', status: 'Active' },
                { type: 'Revenue Milestone', condition: 'Revenue crosses target', val: '₹75,000', status: 'Triggered' },
              ].map(r => (
                <tr key={r.type}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.type}</td>
                  <td>{r.condition}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{r.val}</td>
                  <td><span className={`tag ${r.status === 'Active' ? 'tag-green' : 'tag-orange'}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
