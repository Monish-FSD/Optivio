import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';

// --- CONFIG ---
const GEMINI_API_KEY = "AIzaSyARITsnRe7edzCvqC-Kk--aQQw9jMuyBTg";
const CLOUD_MODEL = "gemini-1.5-flash";

const SUGGESTIONS = [
  'Total revenue summary?', 'Which is the top-selling product?', 
  'Are there any stock alerts?', 'How is our profit trend?',
  'Region performance overview?', 'Customer growth analysis?'
];

export default function Chatbot() {
  const { analyzedData, inventoryData } = useData();
  const [messages, setMessages] = useState([
    { 
      role: 'bot', 
      text: `👋 **Hello! I'm Optivio AI.** I'm powered by Google Gemini and ready to analyze your business. Ask me anything!`, 
      id: 0 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getSystemPrompt = () => {
    const dataSummary = analyzedData ? `
      Current Business Data:
      - Total Revenue: ₹${analyzedData.totalRevenue?.toLocaleString('en-IN') || 0}
      - Total Profit: ₹${analyzedData.totalProfit?.toLocaleString('en-IN') || 0}
      - Total Orders: ${analyzedData.totalOrders || 0}
      - Top Products: ${analyzedData.topProducts?.map(p => `${p.name} (₹${p.revenue || 0})`).join(', ') || 'N/A'}
      - Top Region: ${analyzedData.regionSales?.[0]?.region || 'N/A'}
      - Low Stock Items: ${inventoryData?.filter(i => i.status === 'low').map(i => i.name).join(', ') || 'None'}
    ` : "No business data is currently uploaded.";

    return `You are Optivio AI assistant. Business Data: ${dataSummary}. 
    Answer questions professionally and concisely. Use bold text for key metrics.`;
  };

  const handleSend = async (userText) => {
    const query = userText || input.trim();
    if (!query || isTyping) return;

    setMessages(prev => [...prev, { role: 'user', text: query, id: Date.now() }]);
    setInput('');
    setIsTyping(true);

    try {
      const systemPrompt = getSystemPrompt();
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${CLOUD_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Question: ${query}` }] }]
        })
      });
      if (!response.ok) throw new Error("Cloud AI (Gemini) API error. Please check your connection.");
      const data = await response.json();
      const botText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Cloud AI failed to respond.";
      
      setMessages(prev => [...prev, { role: 'bot', text: botText, id: Date.now() + 1 }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { 
        role: 'bot', 
        text: `❌ **AI Error:** ${error.message}`, 
        id: Date.now() + 1 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minHeight: '80vh' }}>
      <div className="chatbot-grid" style={{ display: 'grid', gap: 24, height: '100%' }}>
        <motion.div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--glass)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #a855f7, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>Optivio Smart AI</div>
                <div style={{ fontSize: 12, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block' }} /> 
                  Powered by Google Gemini
                </div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <div style={{ 
                  background: m.role === 'user' ? 'var(--gradient-primary)' : 'var(--bg-card)', 
                  padding: '12px 18px', borderRadius: m.role === 'user' ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                  border: m.role === 'user' ? 'none' : '1px solid var(--border)', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-line', color: m.role === 'user' ? 'white' : 'var(--text-primary)'
                }}>
                  <div dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
                </div>
              </motion.div>
            ))}
            {isTyping && <div style={{ alignSelf: 'flex-start' }}><div className="typing-dots"><span /><span /><span /></div></div>}
            <div ref={scrollRef} />
          </div>

          <div style={{ padding: '20px 24px', background: 'var(--glass)', borderTop: '1px solid var(--border)' }}>
            <div style={{ position: 'relative', display: 'flex', gap: 12 }}>
              <input className="form-control" style={{ borderRadius: 12, height: 48 }} placeholder="Ask Optivio..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
              <button className="btn btn-primary" style={{ width: 48, height: 48, padding: 0 }} onClick={() => handleSend()} disabled={isTyping || !input.trim()}>🚀</button>
            </div>
          </div>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 16 }}>✨ Quick Analysis</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SUGGESTIONS.map(s => <button key={s} className="btn btn-secondary" style={{ textAlign: 'left', fontSize: 12 }} onClick={() => handleSend(s)} disabled={isTyping}>💬 {s}</button>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
