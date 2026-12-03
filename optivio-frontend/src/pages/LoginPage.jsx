import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

export default function LoginPage() {
  const { login, signup, googleLogin, verify2FA, silentLogout } = useAuth();
  const navigate = useNavigate();

  // Portal: 'admin' | 'customer'
  const [portal, setPortal]  = useState(null); // null = choose screen
  const [tab, setTab]        = useState('login');
  const [step, setStep]      = useState('auth');
  const [form, setForm]      = useState({ name: '', email: '', password: '', phone: '', company: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode]      = useState('');
  const [message, setMessage] = useState('');
  const [error, setError]    = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]  = useState(false);
  const [showCPw, setShowCPw] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset  = () => { setError(''); setForm({ name: '', email: '', password: '', phone: '', company: '' }); setConfirmPassword(''); };

  // ── Google Login ────────────────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    setError(''); setLoading(true);
    try {
      const expectedRole = portal === 'admin' ? 'admin' : 'user';
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const res = await googleLogin(idToken, expectedRole);
      if (!res.success) setError(res.error || 'Google login failed.');
      // Navigation is automatic via AuthContext state change
    } catch (e) { setError('Google Login Failed: ' + e.message); }
    setLoading(false);
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const submitAuth = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    const expectedRole = portal === 'admin' ? 'admin' : 'user';

    if (tab === 'login') {
      const res = await login(form.email, form.password, expectedRole);
      if (res.success) {
        if (res.requires2FA) {
          setStep('verify-2fa'); setMessage(res.message || '2FA code sent.');
        }
        // If not 2FA, session is set, and React Router redirects automatically!
      } else {
        setError(res.error || 'Invalid credentials.');
      }
    } else {
      if (!form.name || !form.email || !form.password || !form.phone || !form.company) {
        setError('All fields are required.'); setLoading(false); return;
      }
      if (form.password !== confirmPassword) {
        setError('Passwords do not match.'); setLoading(false); return;
      }
      const res = await signup(form.name, form.email, form.password, form.phone, form.company, expectedRole);
      if (res.success) navigate('/');
      else setError(res.error || 'Registration failed.');
    }
    setLoading(false);
  };

  const submitVerify = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    const res = await verify2FA(form.email, code);
    if (!res.success) setError(res.error);
    setLoading(false);
  };

  // ── 2FA screen ─────────────────────────────────────────────────────────────
  if (step === 'verify-2fa') {
    return (
      <div className="auth-page">
        <div className="bg-orb bg-orb-1" />
        <motion.div className="auth-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="auth-logo">
            <div className="logo-icon" style={{ margin: '0 auto 12px', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-primary)', borderRadius: 14, fontSize: 26 }}>🔑</div>
            <h2>Two-Factor Auth</h2>
            <p>Code sent to <strong>{form.email}</strong></p>
          </div>
          <form className="auth-form" onSubmit={submitVerify}>
            <div className="form-group">
              <input className="form-control" placeholder="000000" maxLength={6}
                style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8, fontWeight: 700 }}
                value={code} onChange={e => setCode(e.target.value)} />
            </div>
            {error && <div style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }} onClick={() => setStep('auth')}>
              ← Back
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // ── Portal chooser ──────────────────────────────────────────────────────────
  if (!portal) {
    return (
      <div className="auth-page" style={{ flexDirection: 'column' }}>
        <div className="bg-orb bg-orb-1" /><div className="bg-orb bg-orb-2" /><div className="bg-orb bg-orb-3" />

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: 48 }}>
          <img src="/OptivioLogo.png" alt="Optivio" style={{ width: 64, height: 64, borderRadius: 14, marginBottom: 12 }} />
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 800 }}>
            Opti<span style={{ color: 'var(--accent-primary)' }}>vio</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>Choose your portal to continue</p>
        </motion.div>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
          {/* Admin Portal */}
          <motion.button
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            whileHover={{ y: -6, boxShadow: '0 25px 60px rgba(59,130,246,0.35)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setPortal('admin'); reset(); setTab('login'); }}
            style={{
              width: 280, padding: '36px 32px', borderRadius: 24,
              background: 'linear-gradient(145deg, #1e293b, #0f172a)',
              border: '1px solid rgba(59,130,246,0.4)',
              cursor: 'pointer', textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: 72, height: 72, borderRadius: 20, margin: '0 auto 20px',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34,
              boxShadow: '0 0 30px rgba(59,130,246,0.5)'
            }}>🛡️</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 20, color: '#f1f5f9', marginBottom: 8 }}>
              Admin Portal
            </div>
            <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
              Manage inventory, analytics,<br />and customer orders
            </div>
            <div style={{
              marginTop: 24, padding: '10px 24px', borderRadius: 10,
              background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
              color: '#fff', fontWeight: 700, fontSize: 14,
              boxShadow: '0 4px 15px rgba(59,130,246,0.4)'
            }}>
              Enter as Admin →
            </div>
          </motion.button>

          {/* Customer Portal */}
          <motion.button
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            whileHover={{ y: -6, boxShadow: '0 25px 60px rgba(13,148,136,0.35)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setPortal('customer'); reset(); setTab('login'); }}
            style={{
              width: 280, padding: '36px 32px', borderRadius: 24,
              background: 'linear-gradient(145deg, #1e293b, #0f172a)',
              border: '1px solid rgba(13,148,136,0.4)',
              cursor: 'pointer', textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{
              width: 72, height: 72, borderRadius: 20, margin: '0 auto 20px',
              background: 'linear-gradient(135deg, #0d9488, #0891b2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34,
              boxShadow: '0 0 30px rgba(13,148,136,0.5)'
            }}>🛒</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 20, color: '#f1f5f9', marginBottom: 8 }}>
              Customer Portal
            </div>
            <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
              Browse products, shop online<br />and track your orders
            </div>
            <div style={{
              marginTop: 24, padding: '10px 24px', borderRadius: 10,
              background: 'linear-gradient(135deg, #0d9488, #0ea5e9)',
              color: '#fff', fontWeight: 700, fontSize: 14,
              boxShadow: '0 4px 15px rgba(13,148,136,0.4)'
            }}>
              Enter as Customer →
            </div>
          </motion.button>
        </div>
      </div>
    );
  }

  // ── Login / Signup form ─────────────────────────────────────────────────────
  const isAdmin = portal === 'admin';
  const accentColor  = isAdmin ? '#3b82f6' : '#0d9488';
  const accentGrad   = isAdmin ? 'linear-gradient(135deg, #3b82f6, #60a5fa)' : 'linear-gradient(135deg, #0d9488, #0ea5e9)';
  const borderGlow   = isAdmin ? 'rgba(59,130,246,0.4)' : 'rgba(13,148,136,0.4)';
  const portalIcon   = isAdmin ? '🛡️' : '🛒';
  const portalLabel  = isAdmin ? 'Admin Portal' : 'Customer Portal';

  return (
    <div className="auth-page">
      <div className="bg-orb bg-orb-1" /><div className="bg-orb bg-orb-2" /><div className="bg-orb bg-orb-3" />
      <AnimatePresence mode="wait">
        <motion.div
          key={portal}
          className="auth-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          style={{ border: `1px solid ${borderGlow}`, boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${borderGlow}` }}
        >
          {/* Header */}
          <div className="auth-logo">
            <div style={{
              width: 56, height: 56, borderRadius: 14, margin: '0 auto 12px',
              background: accentGrad, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 26,
              boxShadow: `0 0 25px ${borderGlow}`
            }}>
              {portalIcon}
            </div>
            <h1 style={{ fontSize: 22 }}>
              <span style={{ color: accentColor }}>{portalLabel}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              {tab === 'login' ? 'Sign in to your account' : 'Create a new account'}
            </p>
            <button
              onClick={() => { setPortal(null); reset(); }}
              style={{ marginTop: 8, background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 12, cursor: 'pointer' }}
            >
              ← Switch Portal
            </button>
          </div>

          {/* Tabs */}
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login'  ? 'active' : ''}`}
              style={tab === 'login'  ? { background: accentGrad } : {}}
              onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
            <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`}
              style={tab === 'signup' ? { background: accentGrad } : {}}
              onClick={() => { setTab('signup'); setError(''); setConfirmPassword(''); }}>Sign Up</button>
          </div>

          <form className="auth-form" onSubmit={submitAuth}>
            {tab === 'signup' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="name" placeholder="John Doe" className="form-control" value={form.name} onChange={handle} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input name="email" type="email" placeholder="you@company.com" className="form-control" value={form.email} onChange={handle} />
            </div>
            {tab === 'signup' && (
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input name="phone" placeholder="+91 ..." className="form-control" value={form.phone} onChange={handle} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input name="company" placeholder="Acme Inc" className="form-control" value={form.company} onChange={handle} />
                </div>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input name="password" type={showPw ? 'text' : 'password'}
                  placeholder="••••••••" className="form-control" style={{ paddingRight: 40 }}
                  value={form.password} onChange={handle} />
                <span onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', opacity: 0.7, fontSize: 16 }}>
                  {showPw ? '🙈' : '👁️'}
                </span>
              </div>
            </div>
            {tab === 'signup' && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showCPw ? 'text' : 'password'}
                    placeholder="••••••••" className="form-control" style={{ paddingRight: 40 }}
                    value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                  <span onClick={() => setShowCPw(!showCPw)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', opacity: 0.7, fontSize: 16 }}>
                    {showCPw ? '🙈' : '👁️'}
                  </span>
                </div>
              </div>
            )}
            {/* Role badge (read-only, driven by portal choice) */}
            {tab === 'signup' && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                background: `${accentColor}18`, borderRadius: 8, border: `1px solid ${borderGlow}`,
                marginBottom: 8, fontSize: 13, color: accentColor, fontWeight: 600
              }}>
                {portalIcon} Registering as {portalLabel.replace(' Portal', '')}
              </div>
            )}
            {error && <div style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
            <button
              type="submit"
              className="btn"
              style={{ width: '100%', justifyContent: 'center', padding: '13px', background: accentGrad, color: '#fff', fontWeight: 700, border: 'none', fontSize: 15, borderRadius: 12, cursor: 'pointer', boxShadow: `0 4px 20px ${borderGlow}` }}
              disabled={loading}
            >
              {loading ? '⏳ Please wait...' : tab === 'login' ? `🚀 Sign In as ${isAdmin ? 'Admin' : 'Customer'}` : '✨ Create Account'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-secondary)', fontSize: 13 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)', opacity: 0.5 }} />
              <span style={{ padding: '0 12px' }}>OR</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)', opacity: 0.5 }} />
            </div>

            <button type="button" className="btn btn-secondary"
              style={{ width: '100%', gap: 12, padding: '12px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={handleGoogleLogin} disabled={loading}>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" style={{ width: 18, height: 18 }} />
              Continue with Google
            </button>
          </form>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
