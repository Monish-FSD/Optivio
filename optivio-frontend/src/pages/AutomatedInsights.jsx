import { useState } from 'react';
import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';

export default function AutomatedInsights() {
  const { analyzedData } = useData();
  const [filter, setFilter] = useState('all');

  let insights = [];
  if (analyzedData && analyzedData.aiInsight) {
    insights.push({
      type: 'positive',
      icon: '🤖',
      text: `<b>AI Analysis:</b> ${analyzedData.aiInsight.replace('🤖 AI Insight: ', '')}`
    });
    // Add some automatic insights based on numbers
    if (analyzedData.totalRevenue > 100000) {
        insights.push({ type: 'positive', icon: '💰', text: '<b>High Revenue detected:</b> Your total revenue is performing exceptionally well with the uploaded data.' });
    }
    if (analyzedData.totalProfit / analyzedData.totalRevenue < 0.2) {
        insights.push({ type: 'negative', icon: '⚠️', text: '<b>Low Margin Alert:</b> Your profit margin seems to be below 20%. Please review your costs.' });
    }
  }

  const filtered = filter === 'all' ? insights : insights.filter(i => i.type === filter);
  const positive = insights.filter(i => i.type === 'positive').length;
  const negative = insights.filter(i => i.type === 'negative').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div className="grid-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {[
          { label: 'Positive Insights', value: positive, icon: '✅', color: 'green' },
          { label: 'Negative Insights', value: negative, icon: '⚠️', color: 'orange' },
          { label: 'Total Insights', value: insights.length, icon: '🧠', color: 'purple' },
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
          <div>
            <div className="card-title">🧠 Automated Insights</div>
            <div className="card-subtitle">AI-generated using business data patterns</div>
          </div>
          <div className="tab-group">
            {['all', 'positive', 'negative', 'neutral'].map(f => (
              <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f}</button>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)', fontSize: 14 }}>
            🧠 No insights generated yet. Add sales and inventory data to unlock AI insights.
          </div>
        ) : (
          <div className="grid-2" style={{ gap: 12 }}>
            {filtered.map((ins, i) => (
              <motion.div key={i} className="insight-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="insight-icon">{ins.icon}</div>
                <div>
                  <span className={`tag ${ins.type === 'positive' ? 'tag-green' : ins.type === 'negative' ? 'tag-red' : 'tag-cyan'}`} style={{ marginBottom: 6, fontSize: 10 }}>{ins.type?.toUpperCase()}</span>
                  <div className="insight-text" dangerouslySetInnerHTML={{ __html: ins.text }} />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>📋 Trend Summary</div>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
          📊 Trend summary will appear here once enough sales history is available.
        </div>
      </motion.div>
    </div>
  );
}
