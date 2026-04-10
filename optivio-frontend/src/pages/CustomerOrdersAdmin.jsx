import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:8080/api/shop';

export default function CustomerOrdersAdmin() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);  // { userId, name, email }
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [search, setSearch] = useState('');
  const [deliveredOrders, setDeliveredOrders] = useState([]);

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetch(`${API}/admin/customers`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setCustomers(await res.json());
    } catch {}
    finally { setLoading(false); }
  }, [user.token]);

  const fetchDelivered = useCallback(async () => {
    try {
      const res = await fetch(`${API}/admin/orders/delivered`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setDeliveredOrders(await res.json());
    } catch {}
  }, [user.token]);

  useEffect(() => { 
    fetchCustomers(); 
    fetchDelivered();
  }, [fetchCustomers, fetchDelivered]);

  const openCustomer = async (c) => {
    setSelected(c);
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API}/admin/customers/${c.userId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setOrders(await res.json());
    } catch { setOrders([]); }
    finally { setLoadingOrders(false); }
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((s, c) => s + (c.totalSpent || 0), 0);
  const totalOrders  = customers.reduce((s, c) => s + (c.orderCount || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 800 }}>👥 Customer Orders</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>View customer purchase history and spending</p>
      </div>

      {/* Summary stats */}
      <div className="grid-3">
        {[
          { label: 'Total Customers', value: customers.length, icon: '👥', color: 'purple' },
          { label: 'Total Orders',    value: totalOrders,       icon: '📋', color: 'cyan' },
          { label: 'Total Revenue',   value: `₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`, icon: '💰', color: 'green' },
        ].map(s => (
          <div key={s.label} className={`card stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Customer Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">📊 Customer Spending Summary</div>
          <input
            className="form-control" placeholder="🔍 Search customers..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: 240 }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🛍️</div>
            <div>No customer orders yet.</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <motion.tr key={c.userId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.05 }}>
                    <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: `hsl(${(c.userId * 47) % 360}, 60%, 45%)`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 13, color: '#fff', flexShrink: 0
                        }}>
                          {c.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{c.email}</td>
                    <td>
                      <span style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--accent-primary)', padding: '3px 10px', borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
                        {c.orderCount}
                      </span>
                    </td>
                    <td style={{ fontWeight: 800, color: 'var(--accent-green)', fontSize: 15, fontFamily: "'Space Grotesk', sans-serif" }}>
                      ₹{Number(c.totalSpent || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <button
                        onClick={() => openCustomer(c)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: 12 }}
                      >
                        View Details →
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delivered Orders Dashboard Section */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>🚚 Delivered Orders Dashboard</div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
          Orders that have successfully completed the billing and delivery cycle.
        </p>

        {deliveredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🚚</div>
            <div>No orders have been marked as delivered yet.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {deliveredOrders.map(order => (
              <div key={order.orderId} style={{
                border: '1px solid var(--border)', borderRadius: 12, padding: 16,
                background: 'var(--glass)', display: 'flex', flexWrap: 'wrap', gap: 20
              }}>
                <div style={{ flex: 1, minWidth: 250 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--text-primary)' }}>
                        👤 {order.customerName || 'Customer'} <span style={{ fontWeight: 500, fontSize: 13, color: 'var(--text-muted)', marginLeft: 8 }}>({order.customerEmail})</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Date: {new Date(order.createdAt).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-green)' }}>
                      ₹{order.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12, background: 'var(--bg-card)', padding: 12, borderRadius: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Purchased Items</div>
                    {order.items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>🏷️ {item.product} <span style={{ color: 'var(--accent-primary)', fontSize: 13, marginLeft: 6 }}>× {item.quantity}</span></span>
                        <span style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Customer Detail Drawer ────────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              style={{
                position: 'fixed', right: 0, top: 0, bottom: 0, width: 460, maxWidth: '95vw',
                background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
                zIndex: 201, display: 'flex', flexDirection: 'column',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.5)'
              }}
            >
              {/* Drawer header */}
              <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: '50%',
                      background: `hsl(${(selected.userId * 47) % 360}, 60%, 45%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 20, color: '#fff'
                    }}>
                      {selected.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{selected.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{selected.email}</div>
                    </div>
                  </div>
                  <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                  <div style={{ textAlign: 'center', flex: 1, padding: '10px', background: 'var(--glass)', borderRadius: 10, border: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-primary)', fontFamily: "'Space Grotesk', sans-serif" }}>{selected.orderCount}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Orders</div>
                  </div>
                  <div style={{ textAlign: 'center', flex: 2, padding: '10px', background: 'var(--glass)', borderRadius: 10, border: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-green)', fontFamily: "'Space Grotesk', sans-serif" }}>
                      ₹{Number(selected.totalSpent || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Spent</div>
                  </div>
                </div>
              </div>

              {/* Orders list */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12, color: 'var(--text-secondary)' }}>Purchase History</div>
                {loadingOrders ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading orders...</div>
                ) : orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No paid orders found.</div>
                ) : orders.map(order => (
                  <div key={order.orderId} style={{
                    border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 12,
                    background: 'var(--glass)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>Order #{order.orderId}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--accent-green)', fontFamily: "'Space Grotesk', sans-serif" }}>
                        ₹{order.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Product line items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {order.items?.map((item, i) => (
                        <div key={i} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          background: 'var(--bg-card)', borderRadius: 8, padding: '8px 12px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 16 }}>📦</span>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.product}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                ₹{item.price?.toLocaleString('en-IN')} × {item.quantity} units
                              </div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent-primary)' }}>
                            ₹{(item.price * item.quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
