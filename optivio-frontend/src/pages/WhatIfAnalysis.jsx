import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell } from 'recharts';
import { useData } from '../context/DataContext';

export default function WhatIfAnalysis() {
  const { analyzedData } = useData();
  const [priceChange, setPriceChange] = useState(0);
  const [discountPct, setDiscountPct] = useState(0);
  const [marketingBoost, setMarketingBoost] = useState(0);
  const [backendData, setBackendData] = useState(null);

  const BASE_SALES = analyzedData ? analyzedData.totalRevenue : 0;
  const ELASTICITY = 1.4; // price elasticity of demand

  useEffect(() => {
    // Debounce the backend call to avoid spamming the Spring Boot server while dragging sliders
    const timeout = setTimeout(() => {
      const session = JSON.parse(localStorage.getItem('optivio_session') || '{}');
      const token = session.token;
      fetch(`http://localhost:8080/api/whatif/simulate?priceChange=${priceChange}&discount=${discountPct}&marketingBoost=${marketingBoost}`, {
        headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) }
      })
        .then(res => res.json())
        .then(data => setBackendData(data))
        .catch(err => console.error("Could not connect to backend:", err));
    }, 300);
    return () => clearTimeout(timeout);
  }, [priceChange, discountPct, marketingBoost]);

  const finalSales = backendData ? backendData.simulatedRevenue : BASE_SALES;
  const delta = backendData ? backendData.revenueDifference : 0;
  const deltaPct = ((delta / BASE_SALES) * 100).toFixed(1);
  const fmt = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  const compData = [
    { scenario: 'Current', sales: BASE_SALES },
    { scenario: 'Backend Projected', sales: Math.round(finalSales) },
  ];

  const scenarios = [
    { label: 'Price -5%', priceChange: -5, discountPct: 0, marketingBoost: 0, impact: BASE_SALES * (1 - ELASTICITY * -5 / 100) - BASE_SALES },
    { label: 'Price +10%', priceChange: 10, discountPct: 0, marketingBoost: 0, impact: BASE_SALES * (1 - ELASTICITY * 10 / 100) - BASE_SALES },
    { label: '20% Discount', priceChange: 0, discountPct: 20, marketingBoost: 0, impact: BASE_SALES * (1 + 20 * 0.8 / 100) - BASE_SALES },
    { label: 'Mktg +15%', priceChange: 0, discountPct: 0, marketingBoost: 15, impact: BASE_SALES * (1 + 15 / 100) - BASE_SALES },
  ];

  const applyScenario = (s) => {
    setPriceChange(s.priceChange); setDiscountPct(s.discountPct); setMarketingBoost(s.marketingBoost);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="grid-2">
        {/* Controls */}
        <motion.div className="card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>🔧 Simulation Controls</div>

          <div className="form-group">
            <label className="form-label">Price Change: <strong style={{ color: 'var(--accent-primary)' }}>{priceChange > 0 ? '+' : ''}{priceChange}%</strong></label>
            <input type="range" className="sim-slider" min={-30} max={50} value={priceChange} onChange={e => setPriceChange(Number(e.target.value))} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
              <span>-30% (cheaper)</span><span>+50% (expensive)</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Discount %: <strong style={{ color: 'var(--accent-cyan)' }}>{discountPct}%</strong></label>
            <input type="range" className="sim-slider" min={0} max={50} value={discountPct} onChange={e => setDiscountPct(Number(e.target.value))} />
          </div>

          <div className="form-group">
            <label className="form-label">Marketing Boost: <strong style={{ color: 'var(--accent-green)' }}>+{marketingBoost}%</strong></label>
            <input type="range" className="sim-slider" min={0} max={50} value={marketingBoost} onChange={e => setMarketingBoost(Number(e.target.value))} />
          </div>

          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={() => { setPriceChange(0); setDiscountPct(0); setMarketingBoost(0); }}>
            🔄 Reset All
          </button>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--text-secondary)' }}>Quick Scenarios</div>
            {scenarios.map(s => (
              <button key={s.label} className="btn btn-secondary btn-sm" style={{ marginRight: 8, marginBottom: 8 }} onClick={() => applyScenario(s)}>
                {s.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Result */}
        <motion.div className="card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>📊 Simulation Result</div>

          <div className="whatif-result" style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>Projected Monthly Sales</div>
            <div className="impact" style={{ color: delta >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{fmt(finalSales)}</div>
            <div style={{ fontSize: 14, marginTop: 8 }}>
              <span className={`tag ${delta >= 0 ? 'tag-green' : 'tag-red'}`}>
                {delta >= 0 ? '↑ +' : '↓ '}{fmt(Math.abs(delta))} ({deltaPct > 0 ? '+' : ''}{deltaPct}%)
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>vs current: {fmt(BASE_SALES)}</div>
          </div>

          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={compData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="scenario" tick={{ fill: '#94a3b8', fontSize: 13 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 1000}k`} />
              <Tooltip formatter={v => [fmt(v)]} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13 }} />
              <Bar dataKey="sales" name="Sales" radius={[6, 6, 0, 0]}>
                {compData.map((d, i) => <Cell key={i} fill={i === 0 ? '#3b82f6' : (delta >= 0 ? '#0d9488' : '#334155')} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div style={{ marginTop: 16, padding: 14, background: 'var(--glass)', borderRadius: 10, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            💡 <strong style={{ color: 'var(--text-primary)' }}>Backend AI Recommendation:</strong> {backendData ? backendData.recommendation : 'Loading...'}
            <br />
            {backendData && <span style={{ color: 'var(--accent-primary)', fontSize: 11 }}>Calculated dynamically by Spring Boot</span>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
