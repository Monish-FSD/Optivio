import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const USERS_KEY = 'optivio_users';

export default function AdminPanel() {
  const { user } = useAuth();
  const [users, setUsers] = useState(() => {
    const all = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return all.map(u => { const { password, ...rest } = u; return rest; });
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'user' });
  const [msg, setMsg] = useState('');

  const deleteUser = (id) => {
    const all = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const updated = all.filter(u => u.id !== id);
    localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    setUsers(updated.map(u => { const { password, ...rest } = u; return rest; }));
    setMsg('✅ User deleted successfully');
    setTimeout(() => setMsg(''), 3000);
  };

  if (user?.role !== 'admin') {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', marginBottom: 8 }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>Only admins can access this panel.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div className="grid-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Total Users', value: users.length, icon: '👥', color: 'purple' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, icon: '🛡️', color: 'orange' },
          { label: 'Regular Users', value: users.filter(u => u.role === 'user').length, icon: '👤', color: 'cyan' },
        ].map(s => (
          <div key={s.label} className={`card stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </motion.div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="card-header">
          <div className="card-title">👥 User Management</div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>{showForm ? '✕ Cancel' : '+ Add User'}</button>
        </div>

        {msg && <div style={{ padding: '10px 14px', background: 'rgba(13,148,136,0.1)', borderRadius: 8, border: '1px solid rgba(13,148,136,0.3)', color: 'var(--accent-green)', fontSize: 13, marginBottom: 12 }}>{msg}</div>}

        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ background: 'var(--glass)', borderRadius: 12, padding: 16, marginBottom: 16, border: '1px solid var(--border)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Name</label>
                <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input className="form-control" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@company.com" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Role</label>
                <select className="form-control" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn btn-primary btn-sm" onClick={() => {
                if (!form.name || !form.email) return;
                const all = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
                const newUser = { id: Date.now(), ...form, password: 'Pass@123' };
                all.push(newUser);
                localStorage.setItem(USERS_KEY, JSON.stringify(all));
                setUsers([...users, { id: newUser.id, name: form.name, email: form.email, role: form.role }]);
                setForm({ name: '', email: '', role: 'user' });
                setShowForm(false);
                setMsg('✅ User added! Default password: Pass@123');
                setTimeout(() => setMsg(''), 4000);
              }}>Add User</button>
            </div>
          </motion.div>
        )}

        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td>{i+1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: u.role === 'admin' ? 'linear-gradient(135deg,#64748b,#334155)' : 'linear-gradient(135deg,#3b82f6,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>{u.name[0]}</div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</span>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td><span className={`tag ${u.role === 'admin' ? 'tag-orange' : 'tag-purple'}`}>{u.role === 'admin' ? '🛡️ Admin' : '👤 User'}</span></td>
                  <td>
                    <button className="btn btn-danger btn-sm" disabled={u.id === user.id} onClick={() => deleteUser(u.id)} style={{ opacity: u.id === user.id ? 0.5 : 1 }}>
                      {u.id === user.id ? '(You)' : '🗑 Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
