import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const API = 'http://localhost:8080/api/shop';

// Parse CSV text into array of objects
function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return lines.slice(1).map(line => {
    const vals = line.split(',');
    return Object.fromEntries(headers.map((h, i) => [h, vals[i]?.trim() || '']));
  });
}

export default function StockManagement() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [csvRows, setCsvRows] = useState([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('live'); // 'live' | 'import'

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/products`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setProducts(await res.json());
    } catch { toast.error('Cannot load products'); }
    finally { setLoading(false); }
  }, [user.token]);

  // Load on tab switch to live
  const handleTab = (t) => {
    setTab(t);
    if (t === 'live') fetchProducts();
  };

  // CSV file upload
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rows = parseCSV(ev.target.result);
      setCsvRows(rows);
    };
    reader.readAsText(file);
  };

  // Sync CSV to backend
  const handleSync = async () => {
    if (csvRows.length === 0) return toast.error('Upload a CSV first');
    setSyncing(true);
    try {
      // Map CSV columns → expected keys: name/product, sku, category, price, stock, threshold
      const mapped = csvRows.map(r => ({
        name:        r.name || r.product || r.product_name || r.item_name || '',
        sku:         r.sku || r.product_id || '',
        category:    r.category || r.type || '',
        price:       parseFloat(r.price || r.unit_price || r.selling_price || 0),
        stock:       parseInt(r.stock || r.stock_qty || r.quantity || r.stock_level || 0),
        threshold:   parseInt(r.threshold || r.min_stock || 10),
        description: r.description || r.desc || '',
      }));

      const res = await fetch(`${API}/products/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(mapped)
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`✅ Synced ${data.synced} products to shop!`);
        setProducts(data.products);
        setTab('live');
      } else {
        toast.error(data.error || 'Sync failed');
      }
    } catch (e) {
      toast.error('Sync failed: ' + e.message);
    }
    setSyncing(false);
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const inStock  = products.filter(p => p.status === 'in').length;
  const lowStock = products.filter(p => p.status === 'low').length;
  const outStock = products.filter(p => p.status === 'out').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 800 }}>📦 Stock Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>Live stock levels updated by sales</p>
        </div>
        <div className="tab-group" style={{ width: 'auto' }}>
          <button className={`tab-btn ${tab === 'live' ? 'active' : ''}`} onClick={() => handleTab('live')}>📊 Live Stock</button>
          <button className={`tab-btn ${tab === 'import' ? 'active' : ''}`} onClick={() => handleTab('import')}>⬆️ Import CSV</button>
        </div>
      </div>

      {/* ── LIVE STOCK TAB ───────────────────────────────────────── */}
      {tab === 'live' && (
        <>
          {/* Stats */}
          <div className="grid-4">
            {[
              { label: 'Total Products', value: products.length, icon: '📦', color: 'purple' },
              { label: 'In Stock',  value: inStock,  icon: '✅', color: 'green' },
              { label: 'Low Stock', value: lowStock, icon: '⚠️', color: 'orange' },
              { label: 'Out of Stock', value: outStock, icon: '🚨', color: 'cyan' },
            ].map(s => (
              <div key={s.label} className={`card stat-card ${s.color}`}>
                <div className={`stat-icon ${s.color}`}>{s.icon}</div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">🔴 Live Stock Tracker</div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input className="form-control" placeholder="🔍 Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 200 }} />
                <button className="btn btn-secondary btn-sm" onClick={fetchProducts}>🔄 Refresh</button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading stock...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>No Products Yet</div>
                <div style={{ fontSize: 13 }}>Go to "Import CSV" tab to add products from a spreadsheet.</div>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th>Price (₹)</th>
                      <th>Stock</th>
                      <th>Threshold</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</td>
                        <td style={{ color: 'var(--accent-cyan)', fontSize: 12 }}>{p.sku || '—'}</td>
                        <td>{p.category || '—'}</td>
                        <td style={{ fontWeight: 700 }}>₹{p.price?.toLocaleString('en-IN')}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              height: 6, width: Math.max(4, Math.min(100, (p.stockQty / Math.max(p.stockQty + 5, p.threshold * 3)) * 100)) + 'px',
                              maxWidth: 80, borderRadius: 3, flexShrink: 0,
                              background: p.status === 'in' ? 'var(--accent-green)' : p.status === 'low' ? '#eab308' : '#ef4444'
                            }} />
                            <span style={{ fontWeight: 700, fontSize: 14, color: p.status === 'out' ? '#ef4444' : 'var(--text-primary)' }}>
                              {p.stockQty}
                            </span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{p.threshold}</td>
                        <td>
                          <span style={{
                            padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                            background: p.status === 'in' ? 'rgba(13,148,136,0.15)' : p.status === 'low' ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
                            color: p.status === 'in' ? 'var(--accent-green)' : p.status === 'low' ? '#eab308' : '#ef4444',
                          }}>
                            {p.status === 'in' ? '✅ In Stock' : p.status === 'low' ? '⚠️ Low' : '🚨 Out'}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── IMPORT CSV TAB ───────────────────────────────────────── */}
      {tab === 'import' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Upload card */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>⬆️ Import Products from CSV</div>
            <div style={{
              border: '2px dashed var(--border)', borderRadius: 12, padding: '40px 20px',
              textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
              background: 'var(--glass)'
            }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { document.getElementById('csvFileInput').files = e.dataTransfer.files; handleFile({ target: { files: [f] } }); } }}
            >
              <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Drag & Drop CSV or Click to Upload</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                Required columns: <strong>name</strong>, <strong>price</strong>, <strong>stock</strong><br />
                Optional: sku, category, threshold, description
              </div>
              <label htmlFor="csvFileInput" style={{ cursor: 'pointer' }}>
                <span className="btn btn-primary">📂 Choose CSV File</span>
              </label>
              <input id="csvFileInput" type="file" accept=".csv" onChange={handleFile} style={{ display: 'none' }} />
              {csvFileName && <div style={{ marginTop: 12, color: 'var(--accent-primary)', fontWeight: 600 }}>✅ {csvFileName} — {csvRows.length} rows</div>}
            </div>

            {csvRows.length > 0 && (
              <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => { setCsvRows([]); setCsvFileName(''); }}>Clear</button>
                <button className="btn btn-primary" onClick={handleSync} disabled={syncing}>
                  {syncing ? '⏳ Syncing...' : `🚀 Sync ${csvRows.length} Products to Shop`}
                </button>
              </div>
            )}
          </div>

          {/* Preview table */}
          {csvRows.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>👁️ CSV Preview ({csvRows.length} rows)</div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>{Object.keys(csvRows[0]).map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {csvRows.slice(0, 10).map((row, i) => (
                      <tr key={i}>{Object.values(row).map((v, j) => <td key={j}>{v}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
                {csvRows.length > 10 && <div style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: 13 }}>...and {csvRows.length - 10} more rows</div>}
              </div>
            </div>
          )}

          {/* Sample CSV format */}
          <div className="card" style={{ borderColor: 'rgba(59,130,246,0.3)', background: 'rgba(59,130,246,0.05)' }}>
            <div className="card-title" style={{ color: 'var(--accent-primary)', marginBottom: 12 }}>💡 Sample CSV Format</div>
            <pre style={{ fontSize: 12, color: 'var(--text-secondary)', overflowX: 'auto', padding: '12px', background: 'var(--bg-primary)', borderRadius: 8, fontFamily: 'monospace' }}>
{`name,sku,category,price,stock,threshold,description
Apple iPhone 15,IPH15,Electronics,79999,50,5,Latest iPhone
Samsung TV 55",SAMTV55,Electronics,54999,20,3,4K Smart TV
Cotton T-Shirt,CTSH001,Clothing,499,200,20,Premium cotton`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
