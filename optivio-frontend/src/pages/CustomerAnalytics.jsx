import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useData } from '../context/DataContext';

const fmt = n => `₹${(n || 0).toLocaleString('en-IN')}`;

export default function CustomerAnalytics() {
  const { customerData } = useData();
  
  const customers = customerData || [];

  const total = customers.length;
  const returning = customers.filter(c => c.type === 'returning').length;
  const newC = customers.filter(c => c.type === 'new').length;
  const avgOrderValue = total > 0
    ? Math.round(customers.reduce((s, c) => s + (c.totalSpend || 0), 0) / customers.reduce((s, c) => s + (c.orders || 1), 0))
    : 0;

  const newVsReturning = total > 0 ? [
    { name: 'Returning', value: Math.round((returning / total) * 100) },
    { name: 'New', value: Math.round((newC / total) * 100) },
  ] : [];

  const sorted = [...customers].sort((a, b) => b.totalSpend - a.totalSpend);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div className="grid-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Total Customers', value: total, icon: '👥', color: 'purple' },
          { label: 'New Customers', value: newC, icon: '✨', color: 'cyan' },
          { label: 'Returning', value: returning, icon: '🔁', color: 'green' },
          { label: 'Avg Order Value', value: avgOrderValue > 0 ? fmt(avgOrderValue) : '₹0', icon: '💳', color: 'orange' },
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
          <div className="card-header">
            <div className="card-title">👥 New vs Returning</div>
          </div>
          {newVsReturning.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={newVsReturning} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" label={({ name, value }) => `${name} ${value}%`}>
                  <Cell fill="#3b82f6" />
                  <Cell fill="#0ea5e9" />
                </Pie>
                <Tooltip formatter={v => [`${v}%`]} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
              👥 No customer data yet
            </div>
          )}
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
          <div className="card-header">
            <div className="card-title">🔁 Purchase Frequency</div>
          </div>
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
            📊 No purchase data yet
          </div>
        </motion.div>
      </div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="card-header">
          <div className="card-title">🏆 Top Customers</div>
          <div className="card-subtitle">Ranked by total spend</div>
        </div>
        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
            🏆 No customers have been added yet
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>#</th><th>Customer</th><th>Type</th><th>Total Orders</th><th>Total Spend</th><th>Last Order</th></tr></thead>
              <tbody>
                {sorted.map((c, i) => (
                  <tr key={c.id}>
                    <td>#{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="customer-avatar" style={{ background: c.gradient || 'linear-gradient(135deg,#3b82f6,#60a5fa)' }}>{c.name[0]}</div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</span>
                      </div>
                    </td>
                    <td><span className={`tag ${c.type === 'returning' ? 'tag-green' : 'tag-cyan'}`}>{c.type === 'returning' ? '🔁' : '✨'} {c.type}</span></td>
                    <td style={{ fontWeight: 600 }}>{c.orders}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{fmt(c.totalSpend)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.lastOrder}</td>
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
