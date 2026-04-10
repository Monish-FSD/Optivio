import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SHOP_API    = 'http://localhost:8080/api/shop';
const GEMINI_KEY  = 'AIzaSyARITsnRe7edzCvqC-Kk--aQQw9jMuyBTg';
const IMAGE_CACHE = {}; // { productName: base64url }

const CATEGORY_ICONS = {
  electronics: '⚡', food: '🍎', clothing: '👗', books: '📚',
  cosmetics: '💄', toys: '🧸', sports: '⚽', furniture: '🪑', default: '📦'
};
function catIcon(cat) {
  if (!cat) return CATEGORY_ICONS.default;
  const k = Object.keys(CATEGORY_ICONS).find(k => cat.toLowerCase().includes(k));
  return k ? CATEGORY_ICONS[k] : CATEGORY_ICONS.default;
}

async function fetchGeminiImage(productName, category) {
  const cacheKey = `${productName}-${category}`;
  if (IMAGE_CACHE[cacheKey]) return IMAGE_CACHE[cacheKey];
  try {
    const prompt = `A clean, professional product photo of "${productName}" ${category ? `(${category})` : ''} on a white background, studio lighting, sharp focus, high quality commercial photography`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['IMAGE', 'TEXT'] }
        })
      }
    );
    const data = await res.json();
    const imgPart = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (imgPart) {
      const url = `data:${imgPart.inlineData.mimeType};base64,${imgPart.inlineData.data}`;
      IMAGE_CACHE[cacheKey] = url;
      return url;
    }
  } catch {}
  return null;
}

function ProductCard({ product, onBuy }) {
  const [imgUrl, setImgUrl] = useState(null);
  const [imgLoading, setImgLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setImgLoading(true);
    fetchGeminiImage(product.name, product.category).then(url => {
      if (!cancelled) { setImgUrl(url); setImgLoading(false); }
    });
    return () => { cancelled = true; };
  }, [product.name, product.category]);

  const icon = catIcon(product.category);

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, boxShadow: '0 20px 50px rgba(13,148,136,0.25)' }}
      style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid rgba(13,148,136,0.2)' }}
    >
      {/* Image area */}
      <div style={{ height: 160, background: 'var(--bg-card-hover)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
        {imgLoading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 36 }}>{icon}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Generating image...</div>
            <div className="skeleton" style={{ width: '80%', height: 6, borderRadius: 3 }} />
          </div>
        ) : imgUrl ? (
          <img src={imgUrl} alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.08)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          />
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{icon}</div>
        )}
        {/* Stock badge */}
        <div style={{
          position: 'absolute', top: 10, right: 10,
          padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700,
          background: product.status === 'in' ? 'rgba(13,148,136,0.9)' : product.status === 'low' ? 'rgba(234,179,8,0.9)' : 'rgba(239,68,68,0.9)',
          color: '#fff', backdropFilter: 'blur(4px)'
        }}>
          {product.status === 'in' ? '✅ In Stock' : product.status === 'low' ? '⚠️ Low' : '🚨 Out'}
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 2 }}>{product.name}</div>
          {product.category && <div style={{ fontSize: 11, color: '#0d9488', fontWeight: 600 }}>{product.category}</div>}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>📦 {product.stockQty} units left</div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#0d9488', fontFamily: "'Space Grotesk', sans-serif" }}>
            ₹{product.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <button
            onClick={() => onBuy(product)}
            disabled={product.stockQty <= 0}
            style={{
              padding: '8px 16px', borderRadius: 10, border: 'none',
              background: product.stockQty > 0 ? 'linear-gradient(135deg, #0d9488, #0ea5e9)' : 'var(--glass)',
              color: product.stockQty > 0 ? '#fff' : 'var(--text-muted)',
              fontWeight: 700, fontSize: 13, cursor: product.stockQty > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            {product.stockQty > 0 ? '🛒 Buy' : 'Sold Out'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts]   = useState([]);
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch(`${SHOP_API}/products`,  { headers: { Authorization: `Bearer ${user.token}` } }),
        fetch(`${SHOP_API}/orders/my`, { headers: { Authorization: `Bearer ${user.token}` } }),
      ]);
      if (prodRes.ok) setProducts(await prodRes.json());
      if (ordRes.ok)  setOrders(await ordRes.json());
    } catch {}
    setLoading(false);
  }, [user.token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalSpent = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const inStock    = products.filter(p => p.status === 'in').length;
  const featured   = products.filter(p => p.stockQty > 0).slice(0, 8);
  const filtered   = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && p.stockQty > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          padding: '24px 28px',
          background: 'linear-gradient(135deg, rgba(13,148,136,0.15), rgba(14,165,233,0.1))',
          border: '1px solid rgba(13,148,136,0.3)',
          borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: '#0d9488', fontWeight: 600, marginBottom: 4 }}>Welcome back 👋</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 800, marginBottom: 4 }}>
            {user?.name}
          </h1>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Explore our latest products and special offers</div>
        </div>
        <button
          onClick={() => navigate('/shop')}
          style={{
            padding: '12px 28px', borderRadius: 12, border: 'none',
            background: 'linear-gradient(135deg, #0d9488, #0ea5e9)',
            color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(13,148,136,0.4)'
          }}
        >
          🛒 Start Shopping →
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid-4">
        {[
          { label: 'Products Available', value: products.length, icon: '📦', color: 'cyan' },
          { label: 'In Stock Now',       value: inStock,          icon: '✅', color: 'green' },
          { label: 'My Orders',          value: orders.length,    icon: '📋', color: 'purple' },
          { label: 'Total Spent',        value: `₹${totalSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: '💰', color: 'orange' },
        ].map(s => (
          <motion.div key={s.label} className={`card stat-card ${s.color}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Product overview */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 20 }}>🛍️ Featured Products</h2>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>AI-generated product images • Browse & shop</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="form-control" placeholder="🔍 Search products..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: 200 }}
            />
            <button className="btn btn-secondary btn-sm" onClick={fetchData}>🔄</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🏪</div>
            <div>Loading products...</div>
          </div>
        ) : filtered.length === 0 && products.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏪</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No products yet</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>The admin is setting up the shop. Check back soon!</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {(search ? filtered : featured).map((product, i) => (
              <motion.div key={product.id} transition={{ delay: i * 0.05 }}>
                <ProductCard product={product} onBuy={() => navigate('/shop')} />
              </motion.div>
            ))}
          </div>
        )}

        {!search && products.filter(p => p.stockQty > 0).length > 8 && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button onClick={() => navigate('/shop')} className="btn btn-secondary">
              View All {products.length} Products →
            </button>
          </div>
        )}
      </div>

      {/* Recent orders */}
      {orders.length > 0 && (
        <div className="card" style={{ border: '1px solid rgba(13,148,136,0.2)' }}>
          <div className="card-title" style={{ marginBottom: 16 }}>📋 My Recent Orders</div>
          {orders.slice(0, 3).map(order => (
            <div key={order.orderId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Order #{order.orderId}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {order.items?.length} item(s) · {new Date(order.createdAt).toLocaleDateString('en-IN')}
                </div>
              </div>
              <div style={{ fontWeight: 800, color: '#0d9488', fontSize: 15, fontFamily: "'Space Grotesk', sans-serif" }}>
                ₹{order.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
