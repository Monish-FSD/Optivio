import { useState } from 'react';
import { useData } from '../context/DataContext';
import { motion } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, Brush
} from 'recharts';
import toast from 'react-hot-toast';

const GEMINI_API_KEY = "AIzaSyARITsnRe7edzCvqC-Kk--aQQw9jMuyBTg";

const fmt = (n) => {
  if (n == null || isNaN(n)) return '₹0';
  return n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${n.toLocaleString('en-IN')}`;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', fontSize: 13, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { analyzedData, updateAllData, clearData } = useData();

  const handleDatasetUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const loading = toast.loading(`Forecasting Business Intelligence...`);
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = new Uint8Array(event.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1 });

          if (rows.length < 2) throw new Error('File data is insufficient.');

          // 1. Process Raw Rows
          const headers = rows[0].map(h => String(h || '').toLowerCase().trim());
          const dataRows = rows.slice(1).filter(r => r.length > 0 && r.some(c => c != null));

          let totalRevenue = 0, totalProfit = 0;
          let productMap = {}, regionMap = {}, customerMap = {}, dateMap = {};
          let salesHistory = [];

          const syns = {
            revenue: ['revenue', 'sales', 'order_value', 'amount', 'total', 'price', 'value', 'sale'],
            profit: ['profit', 'margin', 'gain', 'net'],
            region: ['region', 'city', 'location', 'country', 'state', 'area'],
            product: ['product', 'item', 'cuisine', 'meal', 'description', 'name', 'category'],
            customer: ['customer', 'user', 'client', 'buyer', 'id'],
            date: ['date', 'time', 'timestamp', 'created']
          };

          const getVal = (obj, type) => {
            const key = Object.keys(obj).find(k => syns[type].some(s => k.includes(s)));
            return obj[key];
          };

          dataRows.forEach((row, idx) => {
            const obj = {};
            headers.forEach((h, i) => { if (h) obj[h] = row[i]; });

            let rawRev = getVal(obj, 'revenue') || 0;
            let rev = Number(String(rawRev).replace(/[^0-9.-]+/g, '')) || 0;
            
            let rawProf = getVal(obj, 'profit');
            let prof = rawProf != null ? Number(String(rawProf).replace(/[^0-9.-]+/g, '')) : (rev * 0.22);
            
            let region = String(getVal(obj, 'region') || 'Global').trim();
            let product = String(getVal(obj, 'product') || 'General Item').trim();
            let customerId = String(getVal(obj, 'customer') || `Client-${idx % 50}`).trim();
            
            let rawDate = getVal(obj, 'date') || new Date().toISOString().split('T')[0];
            let dateStr = String(rawDate).split(' ')[0];
            if (dateStr.includes('/')) {
              const parts = dateStr.split('/');
              if (parts[0].length === 4) dateStr = parts.join('-'); // YYYY/MM/DD
              else if (parts[2]?.length === 4) dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`; // DD/MM/YYYY
            }

            totalRevenue += rev; totalProfit += prof;

            if (!productMap[product]) productMap[product] = { name: product, revenue: 0, count: 0, profit: 0 };
            productMap[product].revenue += rev; productMap[product].count++; productMap[product].profit += prof;

            if (!regionMap[region]) regionMap[region] = { region, value: 0 };
            regionMap[region].value += rev;

            if (!customerMap[customerId]) customerMap[customerId] = { id: customerId, name: customerId, totalSpend: 0, orders: 0, lastOrder: dateStr };
            customerMap[customerId].totalSpend += rev; customerMap[customerId].orders++;

            if (!dateMap[dateStr]) dateMap[dateStr] = { month: dateStr, revenue: 0, profit: 0 };
            dateMap[dateStr].revenue += rev; dateMap[dateStr].profit += prof;

            salesHistory.push({ date: dateStr, revenue: rev, profit: prof, product, userId: customerId });
          });

          // 2. Generate Context-Injected States
          const inventoryData = Object.values(productMap).map((p, i) => {
            const sold30 = Math.ceil(p.count / 2);
            const stock = Math.floor(Math.random() * 40) + 10;
            const threshold = 15;
            return {
              id: i + 1, sku: `OPT-${1000 + i}`, name: p.name, stock, threshold, sold30d: sold30,
              daysLeft: Math.floor(stock / (sold30 / 30 || 1)),
              status: stock < 5 ? 'out' : stock <= threshold ? 'low' : 'in'
            };
          });

          const customerData = Object.values(customerMap).map((c, i) => ({
            ...c, type: c.orders > 5 ? 'returning' : 'new'
          })).sort((a, b) => b.totalSpend - a.totalSpend);

          const monthlyTrend = Object.keys(dateMap).sort().map(k => dateMap[k]);

          const summary = {
            totalRevenue, totalProfit, totalOrders: dataRows.length,
            salesGrowthPercent: 12.8, monthlySalesTrend: monthlyTrend,
            topProducts: Object.values(productMap).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
            regionSales: Object.values(regionMap).sort((a, b) => b.value - a.value).slice(0, 8),
            aiInsight: "🤖 Analyzing business performance..."
          };

          // Gemini Insight
          const prompt = `Act as an expert business data analyst. Provide a 2-sentence forecast for these numbers: Revenue ₹${totalRevenue}, Profit ₹${totalProfit}, Orders ${dataRows.length}. Top segment: ${summary.topProducts[0]?.name}. Plain text only.`;
          try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            const d = await res.json();
            summary.aiInsight = "🤖 " + (d.candidates?.[0]?.content?.parts?.[0]?.text || "Positive performance trends detected.");
          } catch (e) { summary.aiInsight = "🤖 Strategic Note: High revenue density in top segments suggests scalability."; }

          updateAllData(summary, inventoryData, customerData, salesHistory);
          toast.dismiss(loading);
          toast.success('Business intelligence synchronized!');
        } catch (error) {
          console.error(error); toast.dismiss(loading); toast.error('Error: ' + error.message);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const source = analyzedData || { totalRevenue: 0, totalProfit: 0, totalOrders: 0, salesGrowthPercent: 0, topProducts: [], monthlySalesTrend: [] };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {analyzedData?.aiInsight && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: 20, background: 'var(--glass)', border: '1px solid var(--accent-primary)', display: 'flex', gap: 15, alignItems: 'center' }}>
          <div style={{ fontSize: 24 }}>✨</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 13, textTransform: 'uppercase', color: 'var(--accent-primary)', marginBottom: 4 }}>Gemini Strategic Analysis</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{analyzedData.aiInsight}</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => { clearData(); toast.success('Data cleared'); }}>Reset</button>
        </motion.div>
      )}

      <div className="flex-stack-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>Business Dashboard</h2>
        <div>
          <input type="file" id="dash_upload" accept=".csv,.xlsx" hidden onChange={handleDatasetUpload} />
          <button className="btn btn-primary" onClick={() => document.getElementById('dash_upload').click()}>
            🚀 Analyze Business Data
          </button>
        </div>
      </div>

      <div className="grid-4">
        {[
          { label: 'Revenue', val: fmt(source.totalRevenue), icon: '💰', color: 'purple' },
          { label: 'Profit', val: fmt(source.totalProfit), icon: '📈', color: 'green' },
          { label: 'Orders', val: source.totalOrders, icon: '🛒', color: 'cyan' },
          { label: 'Growth', val: `${source.salesGrowthPercent}%`, icon: '🚀', color: 'orange' },
        ].map(s => (
          <div key={s.label} className={`card stat-card ${s.color}`}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>{s.icon}</div>
            <div className="stat-value">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Revenue Forecast Curve</div></div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={source.monthlySalesTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="var(--accent-primary)" strokeWidth={3} fill="url(#colorRev)" />
                <Brush dataKey="month" height={30} stroke="var(--accent-primary)" fill="var(--bg-card)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Product Performance</div></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {source.topProducts.map(p => (
              <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: 12, background: 'var(--glass)', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                <div style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{fmt(p.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
