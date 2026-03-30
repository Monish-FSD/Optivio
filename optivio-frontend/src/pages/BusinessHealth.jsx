import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';

export default function BusinessHealth() {
  const { analyzedData, inventoryData } = useData();
  
  let score = 0;
  let status = 'No Data';
  let breakdown = [];

  if (analyzedData) {
    const profitMargin = (analyzedData.totalProfit / (analyzedData.totalRevenue || 1)) * 100 || 0;
    const inventoryHealth = (inventoryData && inventoryData.length > 0)
      ? (inventoryData.filter(i => i.status === 'in').length / inventoryData.length) * 100 
      : 80;
    
    score = Math.round((profitMargin * 0.5) + (inventoryHealth * 0.3) + 30);
    if (score > 98) score = 98;
    if (score < 10) score = 10;

    status = score > 70 ? 'Good' : score > 35 ? 'Average' : 'Risk';
    
    breakdown = [
      { label: 'Profit Stability', score: Math.round(profitMargin * 2), color: 'var(--accent-green)' },
      { label: 'Inventory Health', score: Math.round(inventoryHealth), color: 'var(--accent-purple)' },
      { label: 'Revenue Growth', score: 82, color: 'var(--accent-cyan)' },
      { label: 'Customer Retention', score: 85, color: 'var(--accent-orange)' },
    ];
    breakdown.forEach(b => { if (b.score > 100) b.score = 100; });
  }

  const statusColors = { Good: 'var(--accent-green)', Average: 'var(--accent-orange)', Risk: 'var(--accent-red)', 'No Data': 'var(--text-muted)' };
  const statusEmoji = { Good: '✅', Average: '⚠️', Risk: '🚨', 'No Data': '📊' };
  const circumference = 2 * Math.PI * 70;
  const dashoffset = circumference - (score / 100) * circumference;
  const resolvedColor = statusColors[status] || 'var(--text-muted)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="grid-2">
        {/* Score Ring */}
        <motion.div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 32 }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="card-title" style={{ marginBottom: 24, textAlign: 'center' }}>📈 Overall Business Health Score</div>
          
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="90" cy="90" r="70" stroke="var(--bg-primary)" strokeWidth="12" fill="none" />
              <motion.circle
                cx="90" cy="90" r="70"
                stroke={resolvedColor}
                strokeWidth="12" fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashoffset }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                style={{ filter: `drop-shadow(0 0 10px ${resolvedColor})` }}
              />
            </svg>
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <div style={{ fontSize: 48, fontWeight: 900, color: resolvedColor, fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1 }}>{score}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>out of 100</div>
            </div>
          </div>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <span style={{ fontSize: 24, marginRight: 8 }}>{statusEmoji[status] || '📊'}</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: resolvedColor, fontFamily: 'Space Grotesk, sans-serif' }}>{status}</span>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>
              {status === 'Good' ? 'Your business is performing well. Keep up the momentum!' :
               status === 'Average' ? 'Business performance is acceptable with room to improve.' :
               status === 'Risk' ? 'Business needs immediate attention and intervention.' :
               'Add sales and inventory data to generate a health score.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 28, marginTop: 20 }}>
            {[{ label: 'Good', range: '70-100', col: 'var(--accent-green)' }, { label: 'Average', range: '40-69', col: 'var(--accent-orange)' }, { label: 'Risk', range: '0-39', col: 'var(--accent-red)' }].map(r => (
              <div key={r.label} style={{ textAlign: 'center' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: r.col, margin: '0 auto 4px' }} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.label}</div>
                <div style={{ fontSize: 11, fontWeight: 600 }}>{r.range}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Score Breakdown */}
        <motion.div className="card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>📊 Score Breakdown</div>
          {breakdown.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
              📊 No score data yet. Add business data to compute breakdown.
            </div>
          ) : (
            <div className="score-breakdown">
              {breakdown.map(b => (
                <div key={b.label} className="score-item">
                  <span className="score-item-label">{b.label}</span>
                  <div className="score-item-bar">
                    <div className="progress-bar">
                      <motion.div
                        className="progress-fill"
                        style={{ background: b.color, width: 0 }}
                        animate={{ width: `${b.score}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                      />
                    </div>
                  </div>
                  <span className="score-item-val" style={{ color: b.color }}>{b.score}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 24 }}>
            <div className="card-title" style={{ marginBottom: 12, fontSize: 14 }}>💡 Recommendations</div>
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: 13, background: 'var(--glass)', borderRadius: 10, border: '1px solid var(--border)' }}>
              Recommendations will appear here once business data is available.
            </div>
          </div>
        </motion.div>
      </div>

      {/* Historical Health */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>📅 Monthly Health Scores</div>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>
          📅 Monthly history will appear here once data is collected over time.
        </div>
      </motion.div>
    </div>
  );
}
