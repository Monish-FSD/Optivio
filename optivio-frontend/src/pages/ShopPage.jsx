import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const API = 'http://localhost:8080/api/shop';

const CATEGORY_ICONS = {
  electronics: '⚡', food: '🍎', clothing: '👗', books: '📚',
  cosmetics: '💄', toys: '🧸', sports: '⚽', furniture: '🪑',
  default: '📦'
};

function getCatIcon(cat) {
  if (!cat) return CATEGORY_ICONS.default;
  const k = Object.keys(CATEGORY_ICONS).find(k => cat.toLowerCase().includes(k));
  return k ? CATEGORY_ICONS[k] : CATEGORY_ICONS.default;
}

export default function ShopPage() {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});          // { productId: qty }
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [showCart, setShowCart] = useState(false);
  const [paying, setPaying] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [tab, setTab] = useState('shop'); // 'shop' | 'orders'
  const navigate = useNavigate();
  
  // New Admin States
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', category: '', price: '', stock: '', description: '', imageUrl: '' });
  const [billedOrders, setBilledOrders] = useState(new Set());

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API}/products`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setProducts(await res.json());
    } catch { toast.error('Cannot load products'); }
    finally { setLoading(false); }
  }, [user.token]);

  const fetchMyOrders = useCallback(async () => {
    try {
      const endpoint = isAdmin ? `${API}/admin/orders/all` : `${API}/orders/my`;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setMyOrders(await res.json());
    } catch {}
  }, [user.token, isAdmin]);

  useEffect(() => { fetchProducts(); fetchMyOrders(); }, [fetchProducts, fetchMyOrders]);

  // ── Cart helpers ────────────────────────────────────────────────────────────
  const addToCart = (product) => {
    if (product.stockQty <= 0) return toast.error('Out of stock!');
    setCart(c => {
      const cur = c[product.id] || 0;
      if (cur >= product.stockQty) return toast('Max stock reached!') && c;
      return { ...c, [product.id]: cur + 1 };
    });
    toast.success(`${product.name} added to cart`);
  };

  const removeFromCart = (id) => setCart(c => { const n = { ...c }; delete n[id]; return n; });
  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setCart(c => ({ ...c, [id]: qty }));
  };

  const cartItems = Object.entries(cart).map(([id, qty]) => ({
    product: products.find(p => p.id === parseInt(id)),
    qty
  })).filter(i => i.product);

  const cartTotal = cartItems.reduce((s, i) => s + i.product.price * i.qty, 0);
  const cartCount = Object.values(cart).reduce((s, v) => s + v, 0);

  // ── Razorpay Checkout ────────────────────────────────────────────────────────
  const handleCheckout = async () => {
    if (cartItems.length === 0) return toast.error('Cart is empty!');
    setPaying(true);
    try {
      const cartPayload = cartItems.map(i => ({ productId: i.product.id, quantity: i.qty }));
      const res = await fetch(`${API}/order/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(cartPayload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order creation failed');

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Optivio Shop',
        description: 'Product Purchase',
        order_id: data.razorpayOrderId,
        prefill: { name: data.customerName, email: data.customerEmail },
        theme: { color: '#3b82f6' },
        handler: async (response) => {
          // Verify payment
          const verRes = await fetch(`${API}/order/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId:   response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            })
          });
          const verData = await verRes.json();
          if (verData.success) {
            toast.success('🎉 Payment successful! Order confirmed.');
            setCart({});
            setShowCart(false);
            fetchProducts(); // refresh stock
            fetchMyOrders();
          } else {
            toast.error('Payment verification failed');
          }
        },
        modal: { ondismiss: () => setPaying(false) }
      });
      rzp.open();
    } catch (e) {
      toast.error(e.message);
    }
    setPaying(false);
  };

  // ── Product File Upload (Admin Only) ───────────────────────────────────────
  const handleProductUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const parseAndUpload = async (data) => {
      // Map generic rows to products (assumes columns: product_name, category, price, stock_quantity, etc.)
      const payload = data.map(row => {
        const name = row['Product Name'] || row['product_name'] || row['Product'] || row['Item Name'] || row['name'] || 'Unknown Item';
        
        // Match common price column names
        const rawPriceStr = row['Price'] || row['price'] || row['Unit Price'] || row['Amount'] || '100';
        const priceParsed = parseFloat(String(rawPriceStr).replace(/[^0-9.]/g, ''));
        const finalPrice = isNaN(priceParsed) ? 100 : priceParsed;

        // Match common stock column names
        const rawStockStr = row['Stock Quantity'] || row['stock_quantity'] || row['Stock'] || row['Qty'] || row['Quantity'] || row['quantity'] || row['Units'] || '0';
        const stockParsed = parseInt(String(rawStockStr).replace(/[^0-9]/g, ''));
        const finalStock = isNaN(stockParsed) ? 0 : stockParsed;

        const imageUrl = row['Image'] || row['Image URL'] || row['imageUrl'] || row['image_url'] || '';

        return {
          name,
          category: row['Category'] || row['category'] || 'General',
          description: row['Description'] || row['description'] || '',
          price: finalPrice,
          stock: finalStock,
          stockQty: finalStock,
          imageUrl
        };
      }).filter(p => p.name !== 'Unknown Item');

      if (payload.length === 0) return toast.error('No valid products found in file.');
      
      const toastId = toast.loading('Syncing products to database...');
      try {
        const res = await fetch(`${API}/products/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Database sync failed');
        toast.success(`Successfully uploaded ${payload.length} products!`, { id: toastId });
        fetchProducts(); // refresh UI
      } catch (err) {
        toast.error(err.message, { id: toastId });
      }
    };

    if (file.name.match(/\.(xlsx|xls)$/i)) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const data = XLSX.utils.sheet_to_json(wb.Sheets[wsname]);
          parseAndUpload(data);
        } catch (e) { toast.error("Excel parse failed."); }
      };
      reader.readAsBinaryString(file);
    } else if (file.name.match(/\.json$/i)) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const json = JSON.parse(evt.target.result);
          parseAndUpload(Array.isArray(json) ? json : [json]);
        } catch (e) { toast.error("Invalid JSON format."); }
      };
      reader.readAsText(file);
    } else {
      // Treat everything else as CSV/Text/Raw and let PapaParse automatically figure it out
      Papa.parse(file, {
        header: true, skipEmptyLines: true,
        complete: (results) => parseAndUpload(results.data),
        error: (err) => toast.error("Could not extract data from this format: " + err.message)
      });
    }
    e.target.value = ''; // Reset input
  };

  const handleClearProducts = async () => {
    if (!window.confirm("Are you sure you want to delete ALL products from the database? This cannot be undone.")) return;
    const tid = toast.loading('Clearing all products...');
    try {
      const res = await fetch(`${API}/products/clear`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) {
        toast.success("All products cleared successfully!", { id: tid });
        fetchProducts();
      } else {
        throw new Error('Failed to clear products');
      }
    } catch(err) {
      toast.error(err.message, { id: tid });
    }
  };

  const handleManualAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      return toast.error("Please fill all required fields");
    }
    const payload = [{
      name: newProduct.name,
      category: newProduct.category || 'General',
      description: newProduct.description,
      price: parseFloat(newProduct.price) || 0,
      stock: parseInt(newProduct.stock) || 0,
      stockQty: parseInt(newProduct.stock) || 0,
      imageUrl: newProduct.imageUrl
    }];

    const tid = toast.loading("Adding product...");
    try {
      const res = await fetch(`${API}/products/sync`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
         body: JSON.stringify(payload)
      });
      if(res.ok) {
        toast.success("Product added manually!", { id: tid });
        setShowAddModal(false);
        setNewProduct({ name: '', category: '', price: '', stock: '', description: '', imageUrl: '' });
        fetchProducts();
      } else { throw new Error('Failed to add product'); }
    } catch(err) { toast.error(err.message, { id: tid }); }
  };

  const generateInvoice = (order) => {
    const win = window.open('', '_blank');
    if (!win) return toast.error("Pop-up blocked. Please allow popups to download invoice.");

    const tableRows = order.items.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee; font-weight: 500;">${item.product}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toFixed(2)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: 700;">₹${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join('');

    const html = `
      <html>
        <head>
          <title>Invoice - Order #${order.orderId}</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Inter', sans-serif; background: #fff; color: #111; margin: 0; padding: 40px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .invoice-box { max-width: 800px; margin: auto; padding: 40px; border: 1px solid #eee; border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05); }
            .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 4px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
            .company { font-size: 36px; font-weight: 900; color: #3b82f6; letter-spacing: -1px; }
            .title { font-size: 22px; font-weight: 700; color: #444; text-transform: uppercase; letter-spacing: 2px;}
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; line-height: 1.8; color: #555; background: #f8fafc; padding: 20px; border-radius: 8px;}
            .details-grid strong { color: #222; width: 120px; display: inline-block;}
            table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { background: #f1f5f9; padding: 16px; text-align: left; font-weight: 700; color: #333; font-size: 14px; text-transform: uppercase; border-radius: 4px;}
            th.text-right { text-align: right; }
            th.text-center { text-align: center; }
            .total-row { display: flex; justify-content: flex-end; align-items: center; gap: 40px; background: #eff6ff; padding: 24px; border-radius: 8px; font-weight: 800; font-size: 22px; }
            .footer { margin-top: 60px; text-align: center; color: #666; font-size: 15px; border-top: 1px dashed #ccc; padding-top: 30px;}
            @media print { body { padding: 0; } .invoice-box { border: none; box-shadow: none; padding: 0;} .header { border-bottom: 4px solid #3b82f6 !important;} }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <div class="header">
              <div class="company">OPTIVIO</div>
              <div class="title">Invoice / Bill</div>
            </div>
            
            <div class="details-grid">
              <div>
                <strong>Customer:</strong> ${order.customerName || 'Valued Customer'}<br>
                <strong>Email:</strong> ${order.customerEmail || 'Not Provided'}
              </div>
              <div>
                <strong>Order ID:</strong> #${order.orderId}<br>
                <strong>Date & Time:</strong> ${new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Purchased Product</th>
                  <th class="text-center">Qty</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>

            <div class="total-row">
              <div style="color: #475569;">Grand Total:</div>
              <div style="color: #059669;">₹${order.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            </div>

            <div class="footer">
              <div style="font-weight: 800; font-size: 20px; color: #1e293b; margin-bottom: 8px;">Appreciate Your Purchase! Thank You. 🙏</div>
              <div>For payment queries, please reach out to our billing team at support@optivio.com</div>
            </div>
          </div>
        </body>
      </html>
    `;

    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    
    setTimeout(() => { 
      win.print(); 
      setBilledOrders(prev => new Set(prev).add(order.orderId));
    }, 500);
  };

  // ── Filter ──────────────────────────────────────────────────────────────────
  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (catFilter === 'all' || p.category === catFilter)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 800 }}>🛒 Shop</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>Browse and purchase products</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {!isAdmin ? (
            <>
              <div className="tab-group" style={{ width: 'auto' }}>
                <button className={`tab-btn ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}>🛍️ Shop</button>
                <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>📋 My Orders</button>
              </div>
              {tab === 'shop' && (
                <button
                  onClick={() => setShowCart(true)}
                  style={{
                    position: 'relative', padding: '10px 20px',
                    background: cartCount > 0 ? 'var(--gradient-primary)' : 'var(--glass)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: cartCount > 0 ? '#fff' : 'var(--text-primary)',
                    fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                    transition: 'all 0.2s'
                  }}
                >
                  🛒 Cart
                  {cartCount > 0 && (
                    <span style={{
                      background: '#ef4444', color: '#fff', fontSize: 11, fontWeight: 700,
                      width: 20, height: 20, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>{cartCount}</span>
                  )}
                </button>
              )}
            </>
          ) : (
            <>
              <div className="tab-group" style={{ width: 'auto' }}>
                <button className={`tab-btn ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}>📦 Shop Items</button>
                <button className={`tab-btn ${tab === 'billing' ? 'active' : ''}`} onClick={() => setTab('billing')}>🧾 Generate Bill</button>
              </div>
              <button 
                onClick={handleClearProducts}
                style={{ padding: '8px 16px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
                🗑 Clear All
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                style={{ padding: '8px 16px', background: 'var(--bg-card-hover)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>
                + Add Manually
              </button>
              <label style={{
                padding: '10px 20px', background: 'var(--gradient-primary)', border: 'none',
                borderRadius: 'var(--radius-sm)', color: '#fff', fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(59,130,246,0.3)'
              }}>
                <span style={{ fontSize: 18 }}>⬆️</span> Product Data
                <input type="file" style={{ display: 'none' }} accept="*" onChange={handleProductUpload} />
              </label>
            </>
          )}
        </div>
      </div>

      {/* ── SHOP TAB ────────────────────────────────────────────────── */}
      {tab === 'shop' && (
        <>
          {/* Search + Filter */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="form-control" placeholder="🔍 Search products..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: 200 }}
            />
            <select className="form-control" value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ minWidth: 160 }}>
              {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
            </select>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏪</div>
              <div>Loading products...</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No Products Found</div>
              <div style={{ fontSize: 13 }}>Import CSV data from Inventory Analytics to add products.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {filtered.map(product => {
                const prodStatus = product.stockQty > 10 ? 'in' : product.stockQty > 0 ? 'low' : 'out';
                
                // Admin specific backgrounds for stock warnings
                const adminWarningBg = isAdmin && prodStatus === 'low' ? 'rgba(250, 204, 21, 0.15)' : 
                                       isAdmin && prodStatus === 'out' ? 'rgba(239, 68, 68, 0.1)' : '';

                return (
                <motion.div
                  key={product.id}
                  className="card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(59,130,246,0.2)' }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 20, position: 'relative', overflow: 'hidden', background: adminWarningBg || 'var(--glass)', border: adminWarningBg ? `1px solid ${prodStatus === 'low' ? '#facc15' : '#ef4444'}` : '1px solid var(--border)' }}
                >
                  {/* Stock badge (Admin only) */}
                  {isAdmin && (
                    <span style={{
                      position: 'absolute', top: 12, right: 12, zIndex: 10,
                      padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                      background: prodStatus === 'in' ? 'rgba(13,148,136,0.15)' : prodStatus === 'low' ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
                      color: prodStatus === 'in' ? 'var(--accent-green)' : prodStatus === 'low' ? '#eab308' : '#ef4444',
                    }}>
                      {prodStatus === 'in' ? '✅ In Stock' : prodStatus === 'low' ? '⚠️ Low Stock' : '🚨 Out'}
                    </span>
                  )}

                  {/* Product Image or Fallback */}
                  {product.imageUrl ? (
                    <div style={{
                      width: '100%', height: 160, borderRadius: 12, overflow: 'hidden', 
                      background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ) : (
                    <div style={{
                      width: 56, height: 56, borderRadius: 16,
                      background: 'var(--gradient-primary)', opacity: 0.9,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28
                    }}>
                      {getCatIcon(product.category)}
                    </div>
                  )}

                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 4 }}>{product.name}</div>
                    {product.category && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{product.category}</div>}
                    {product.description && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.4 }}>{product.description}</div>}
                  </div>

                  <div style={{ marginTop: 'auto' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-primary)', fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>
                      ₹{product.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    {/* Stock available quantity (Admin only) */}
                    {isAdmin && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                        📦 {product.stockQty} units available
                      </div>
                    )}

                    {!isAdmin && (
                      <div style={{ marginTop: 'auto' }}>
                        {cart[product.id] ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button onClick={() => updateQty(product.id, (cart[product.id] || 1) - 1)}
                              style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-card-hover)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 700, fontSize: 16 }}>−</button>
                            <span style={{ fontWeight: 700, fontSize: 15, minWidth: 24, textAlign: 'center' }}>{cart[product.id]}</span>
                            <button onClick={() => updateQty(product.id, (cart[product.id] || 0) + 1)}
                              style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--gradient-primary)', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 16 }}>+</button>
                            <span style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 600, marginLeft: 4 }}>In cart</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            disabled={product.stockQty <= 0}
                            style={{
                              width: '100%', padding: '10px', borderRadius: 10,
                              background: product.stockQty > 0 ? 'var(--gradient-primary)' : 'var(--glass)',
                              border: 'none', color: product.stockQty > 0 ? '#fff' : 'var(--text-muted)',
                              fontWeight: 700, cursor: product.stockQty > 0 ? 'pointer' : 'not-allowed',
                              fontSize: 14, transition: 'all 0.2s'
                            }}
                          >
                            {product.stockQty > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )})}
            </div>
          )}
        </>
      )}

      {/* ── MY ORDERS TAB ───────────────────────────────────────────── */}
      {tab === 'orders' && (
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>📋 My Purchase History</div>
          {myOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🛍️</div>
              <div>No orders yet. Start shopping!</div>
            </div>
          ) : myOrders.map(order => (
            <div key={order.orderId} style={{
              border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 12
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Order #{order.orderId}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent-green)' }}>
                  ₹{order.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {order.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span>📦 {item.product} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── BILLING TAB (ADMIN ONLY) ──────────────────────────────────────── */}
      {tab === 'billing' && isAdmin && (
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>🧾 Customer Invoices & Billing</div>
          {myOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🧾</div>
              <div>No paid orders available to bill.</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Purchases made by customers will appear here for confirmation.</div>
            </div>
          ) : myOrders.map(order => (
            <div key={order.orderId} style={{
              border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 16,
              background: 'var(--glass)', display: 'flex', flexWrap: 'wrap', gap: 20
            }}>
              <div style={{ flex: 1, minWidth: 250 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>Order #{order.orderId}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-green)' }}>
                    ₹{order.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
                      <span>📦 {item.product} × {item.quantity}</span>
                      <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, minWidth: 150 }}>
                <button
                  onClick={() => generateInvoice(order)}
                  style={{ background: 'var(--gradient-primary)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 15px rgba(59,130,246,0.3)' }}
                >
                  📄 Generate Bill
                </button>
                {billedOrders.has(order.orderId) && (
                  <button
                    onClick={async () => {
                      const tid = toast.loading('Marking as delivered...');
                      try {
                        const res = await fetch(`${API}/admin/orders/${order.orderId}/deliver`, {
                          method: 'PUT',
                          headers: { Authorization: `Bearer ${user.token}` }
                        });
                        if (res.ok) {
                          toast.success('🎉 Handed over to delivery!', { id: tid });
                          navigate('/customer-orders');
                        } else {
                          const errResp = await res.json().catch(() => null);
                          throw new Error(`Failed to update. Status: ${res.status}. ${errResp?.error ? 'Detailed err: ' + errResp.error : ''}`);
                        }
                      } catch (e) { toast.error(e.message, { id: tid }); }
                    }}
                    style={{ background: 'var(--bg-card-hover)', color: 'var(--accent-primary)', border: '1px solid rgba(59,130,246,0.3)', padding: '10px 16px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
                  >
                    ✅ Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── CART SIDEBAR (CUSTOMER ONLY) ────────────────────────────────────── */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              style={{
                position: 'fixed', right: 0, top: 0, bottom: 0, width: 380, maxWidth: '90vw',
                background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
                zIndex: 201, display: 'flex', flexDirection: 'column', boxShadow: '-20px 0 60px rgba(0,0,0,0.4)'
              }}
            >
              {/* Cart header */}
              <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18 }}>🛒 Your Cart</div>
                <button onClick={() => setShowCart(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
              </div>

              {/* Cart items */}
              <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
                {cartItems.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px 20px' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                    <div>Your cart is empty</div>
                  </div>
                ) : cartItems.map(({ product, qty }) => (
                  <div key={product.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                      {getCatIcon(product.category)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--accent-primary)', fontWeight: 700 }}>₹{product.price?.toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => updateQty(product.id, qty - 1)} style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--bg-card-hover)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 700 }}>−</button>
                      <span style={{ fontWeight: 700, width: 20, textAlign: 'center', fontSize: 14 }}>{qty}</span>
                      <button onClick={() => updateQty(product.id, qty + 1)} style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--gradient-primary)', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700 }}>+</button>
                    </div>
                    <button onClick={() => removeFromCart(product.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16 }}>🗑</button>
                  </div>
                ))}
              </div>

              {/* Cart footer */}
              <div style={{ padding: 20, borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Total</span>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 20, color: 'var(--accent-primary)' }}>
                    ₹{cartTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={paying || cartItems.length === 0}
                  style={{
                    width: '100%', padding: '14px', borderRadius: 12,
                    background: 'var(--gradient-primary)', border: 'none',
                    color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer',
                    boxShadow: '0 4px 20px rgba(59,130,246,0.4)',
                    opacity: paying ? 0.7 : 1, transition: 'all 0.2s'
                  }}
                >
                  {paying ? '⏳ Processing...' : '💳 Pay with Razorpay'}
                </button>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                  🔒 Secured by Razorpay
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── MANUAL ADD PRODUCT MODAL ────────────────────────────────────── */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 300, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              style={{
                position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                width: 400, maxWidth: '90vw', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 16, zIndex: 301, padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, margin: 0 }}>➕ Add Product</h2>
                <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
              </div>
              
              <form onSubmit={handleManualAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>Product Name *</label>
                  <input className="form-control" autoFocus required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} placeholder="e.g. Wireless Mouse" />
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>Price (₹) *</label>
                    <input className="form-control" type="number" required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} placeholder="e.g. 999" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>Stock Qty *</label>
                    <input className="form-control" type="number" required value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} placeholder="e.g. 50" />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>Category</label>
                  <input className="form-control" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} placeholder="e.g. Electronics" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>Product Image</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="form-control" 
                    style={{ padding: '8px' }}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setNewProduct({...newProduct, imageUrl: reader.result});
                        reader.readAsDataURL(file);
                      }
                    }} 
                  />
                  {newProduct.imageUrl && (
                    <img src={newProduct.imageUrl} alt="preview" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} />
                  )}
                </div>
                <button type="submit" style={{
                  padding: '12px', background: 'var(--gradient-primary)', border: 'none', borderRadius: 8,
                  color: '#fff', fontWeight: 600, cursor: 'pointer', marginTop: 8
                }}>
                  Save Product
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
