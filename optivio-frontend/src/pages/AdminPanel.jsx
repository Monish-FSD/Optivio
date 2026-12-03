import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:8080/api/users';

export default function AdminPanel() {
  const { user } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'admin' | 'user'
  const [msg, setMsg]         = useState({ text: '', type: '' });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/all`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        setMsg({ text: '❌ Failed to load users from database.', type: 'error' });
      }
    } catch {
      setMsg({ text: '❌ Cannot connect to backend.', type: 'error' });
    }
    setLoading(false);
  }, [user.token]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  if (user?.role?.toLowerCase() !== 'admin') {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', marginBottom: 8 }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>Only admins can access this panel.</p>
      </div>
    );
  }

  const admins    = users.filter(u => u.role?.toUpperCase() === 'ADMIN');
  const customers = users.filter(u => u.role?.toUpperCase() !== 'ADMIN');

  const filtered = users.filter(u => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' ||
                      (roleFilter === 'admin'    && u.role?.toUpperCase() === 'ADMIN') ||
                      (roleFilter === 'customer' && u.role?.toUpperCase() !== 'ADMIN');
    return matchSearch && matchRole;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Stats */}
      <motion.div className="grid-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Total Users',   value: users.length,     icon: '👥', color: 'purple' },
          { label: 'Admins',        value: admins.length,    icon: '🛡️', color: 'orange' },
          { label: 'Customers',     value: customers.length, icon: '🛒', color: 'cyan'   },
        ].map(s => (
          <div key={s.label} className={`card stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Notification */}
      {msg.text && (
        <div style={{
          padding: '12px 16px', borderRadius: 10, fontSize: 13,
          background: msg.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(13,148,136,0.1)',
          border: `1px solid ${msg.type === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(13,148,136,0.3)'}`,
          color: msg.type === 'error' ? '#ef4444' : 'var(--accent-green)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          {msg.text}
          <button onClick={() => setMsg({ text: '', type: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontSize: 16 }}>✕</button>
        </div>
      )}

      {/* User list */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="card-title">
            👥 All Users
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>
              (from MySQL database)
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Role filter tabs */}
            <div className="tab-group" style={{ width: 'auto' }}>
              {[
                { key: 'all',      label: '🌐 All' },
                { key: 'admin',    label: '🛡️ Admins' },
                { key: 'customer', label: '🛒 Customers' },
              ].map(f => (
                <button
                  key={f.key}
                  className={`tab-btn ${roleFilter === f.key ? 'active' : ''}`}
                  onClick={() => setRoleFilter(f.key)}
                  style={{ fontSize: 12, padding: '6px 12px' }}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <input
              className="form-control"
              placeholder="🔍 Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 200 }}
            />
            <button className="btn btn-secondary btn-sm" onClick={fetchUsers} title="Refresh from DB">
              🔄 Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>⏳</div>
            <div>Loading users from database...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            No users found.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Role (DB)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const isAdmin = u.role?.toUpperCase() === 'ADMIN';
                  const isSelf  = u.email === user.email;
                  return (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{i + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                            background: isAdmin
                              ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                              : 'linear-gradient(135deg, #0d9488, #0891b2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 14, fontWeight: 700, color: '#fff',
                            boxShadow: isAdmin ? '0 0 12px rgba(59,130,246,0.4)' : '0 0 12px rgba(13,148,136,0.4)'
                          }}>
                            {u.name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                              {u.name}
                              {isSelf && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>(you)</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{u.email}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{u.company || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{u.phone || '—'}</td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                          background: isAdmin
                            ? 'rgba(59,130,246,0.15)' : 'rgba(13,148,136,0.15)',
                          color: isAdmin ? 'var(--accent-primary)' : '#0d9488',
                          border: `1px solid ${isAdmin ? 'rgba(59,130,246,0.3)' : 'rgba(13,148,136,0.3)'}`,
                        }}>
                          {isAdmin ? '🛡️ ADMIN' : '🛒 CUSTOMER'}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer note */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>🗄️</span>
          <span>Data fetched live from <strong>MySQL</strong> · {users.length} total users registered</span>
        </div>
      </motion.div>
    </div>
  );
}
