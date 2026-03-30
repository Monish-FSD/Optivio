import { useState } from 'react';
import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';

export default function InventoryAnalytics() {
  const { inventoryData } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const inventory = inventoryData || [];
  const avgSold = inventory.length > 0 ? (inventory.reduce((s, i) => s + (i.sold30d || 0), 0) / inventory.length) : 0;

  const filtered = inventory.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) &&
    (statusFilter === 'all' || i.status === statusFilter)
  );

  const inStock = inventory.filter(i => i.status === 'in').length;
  const lowStock = inventory.filter(i => i.status === 'low').length;
  const outOfStock = inventory.filter(i => i.status === 'out').length;
  const fastMoving = inventory.filter(i => i.sold30d > avgSold).sort((a,b)=>b.sold30d - a.sold30d).slice(0, 5);
  const slowMoving = inventory.filter(i => i.sold30d <= avgSold).sort((a,b)=>a.sold30d - b.sold30d).slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div className="grid-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Total SKUs', value: inventory.length, icon: '📦', color: 'purple' },
          { label: 'In Stock', value: inStock, icon: '✅', color: 'green' },
          { label: 'Low Stock', value: lowStock, icon: '⚠️', color: 'orange' },
          { label: 'Out of Stock', value: outOfStock, icon: '🚨', color: 'cyan' },
        ].map(s => (
          <div key={s.label} className={`card stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </motion.div>

      <div className="grid-2">
        <motion.div className="card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>🚀 Fast Moving Items</div>
          {fastMoving.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: 14 }}>🔥 No fast-moving items yet</div>
          ) : fastMoving.map(item => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 20 }}>🔥</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.sku}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-green)' }}>{item.sold30d} sold</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>last 30 days</div>
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>🐢 Slow Moving Items</div>
          {slowMoving.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: 14 }}>❄️ No slow-moving items yet</div>
          ) : slowMoving.map(item => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 20 }}>❄️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.sku}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-orange)' }}>{item.sold30d} sold</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>last 30 days</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="card-header">
          <div className="card-title">📋 Full Inventory</div>
          <div className="flex-stack-mobile" style={{ display: 'flex', gap: 10 }}>
            <input className="form-control" style={{ flex: 1, minWidth: 200 }} placeholder="🔍 Search products..." value={search} onChange={e => setSearch(e.target.value)} />
            <select className="form-control" style={{ flex: 1, minWidth: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
            📦 No inventory items found. Add products from the backend to see them here.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>SKU</th><th>Product</th><th>Stock</th><th>Threshold</th><th>Sold (30d)</th><th>Days Left</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td style={{ color: 'var(--accent-cyan)', fontWeight: 600, fontSize: 12 }}>{item.sku}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</td>
                    <td style={{ fontWeight: 700 }}>{item.stock}</td>
                    <td>{item.threshold}</td>
                    <td>{item.sold30d}</td>
                    <td style={{ color: item.daysLeft < 5 ? 'var(--accent-red)' : item.daysLeft < 15 ? 'var(--accent-orange)' : 'var(--accent-green)', fontWeight: 600 }}>
                      {item.daysLeft === 0 ? '-' : `${item.daysLeft}d`}
                    </td>
                    <td>
                      <span className={`inv-status ${item.status}`}>
                        {item.status === 'in' ? '✅ In Stock' : item.status === 'low' ? '⚠️ Low' : '🚨 Out'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
