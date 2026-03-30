import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

export default function LoginPage() {
  const { login, signup, googleLogin, verify2FA } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [step, setStep] = useState('auth'); // auth, verify-2fa
  const [role, setRole] = useState('user');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', company: '' });
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const res = await googleLogin(idToken);
      if (!res.success) {
        setError(res.error || 'Google login failed.');
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error("Firebase Login Error:", error);
      setError('Google Login Failed: ' + error.message);
    }
    setLoading(false);
  };

  const submitAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (tab === 'login') {
      const res = await login(form.email, form.password);
      if (res.success) {
        if (res.requires2FA) {
          setStep('verify-2fa');
          setMessage(res.message || 'A 2FA code has been sent to your email.');
        }
        // If token returned directly (no 2FA, no email verify) → AuthContext handles redirect automatically
      } else {
        setError(res.error || 'Authentication failed. Please check your credentials.');
      }
    } else {
      if (!form.name || !form.email || !form.password || !form.phone || !form.company) {
        setError('All fields required. Please fill in Name, Email, Password, Phone and Company.');
        setLoading(false);
        return;
      }
      if (form.password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter.');
        setLoading(false);
        return;
      }
      const res = await signup(form.name, form.email, form.password, form.phone, form.company, role);
      if (res.success) {
        // Success directly logs user in or requires 2FA (if enabled globally, though usually not on signup)
        navigate('/');
      } else {
        setError(res.error || 'Registration failed. Please try again.');
      }
    }
    setLoading(false);
  };

  const submitVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    let res;
    if (step === 'verify-2fa') {
      res = await verify2FA(form.email, code);
    }
    if (!res.success) {
      setError(res.error);
    }
    setLoading(false);
  };

  if (step === 'verify-2fa') {
    return (
      <div className="auth-page">
        <div className="bg-orb bg-orb-1" />
        <motion.div className="auth-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="auth-logo">
            <div className="logo-icon">🔑</div>
            <h2>Two-Factor Authentication</h2>
            <p>Enter the 6-digit code sent to <strong>{form.email}</strong></p>
            {message && (
              <div style={{ marginTop: 12, padding: 10, background: 'rgba(34,197,94,0.1)', borderRadius: 8, fontSize: 13, color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)' }}>
                ✉️ {message}
              </div>
            )}
          </div>
          <form className="auth-form" onSubmit={submitVerify}>
            <div className="form-group">
              <input 
                className="form-control" 
                placeholder="000000" 
                maxLength={6} 
                style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8, fontWeight: 700 }}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            {error && <div style={{ color: 'var(--accent-red)', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }} onClick={() => setStep('auth')}>
              Back to Sign In
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="bg-orb bg-orb-1" /><div className="bg-orb bg-orb-2" /><div className="bg-orb bg-orb-3" />
      <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <div className="auth-logo">
          <img src="/OptivioLogo.png" alt="Optivio" style={{ width: 64, height: 64, margin: '0 auto 12px', display: 'block', borderRadius: 12 }} />
          <h1>Opti<span style={{ color: 'var(--accent-primary)' }}>vio</span></h1>
          <p>Sales Intelligence Platform</p>
        </div>
        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
          <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => { setTab('signup'); setError(''); setConfirmPassword(''); }}>Sign Up</button>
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
                <label className="form-label">Phone Number</label>
                <input name="phone" placeholder="+91 ..." className="form-control" value={form.phone} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input name="company" placeholder="Acme Inc" className="form-control" value={form.company} onChange={handle} />
              </div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                name="password" type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" className="form-control" style={{ paddingRight: 40 }}
                value={form.password} onChange={handle} 
              />
              <span 
                onClick={() => setShowPassword(!showPassword)} 
                title={showPassword ? "Hide Password" : "Show Password"}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', opacity: 0.7, fontSize: 16 }}
              >
                {showPassword ? '🙈' : '👁️'}
              </span>
            </div>
          </div>
          {tab === 'signup' && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  placeholder="••••••••" className="form-control" style={{ paddingRight: 40 }}
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} 
                />
                <span 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                  title={showConfirmPassword ? "Hide Password" : "Show Password"}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', opacity: 0.7, fontSize: 16 }}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </span>
              </div>
            </div>
          )}
          {tab === 'signup' && (
            <div className="form-group">
              <label className="form-label">Role</label>
              <div className="role-select">
                <button type="button" className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>🛡️ Admin</button>
                <button type="button" className={`role-btn ${role === 'user' ? 'active' : ''}`} onClick={() => setRole('user')}>👤 User</button>
              </div>
            </div>
          )}
          {error && <div style={{ color: 'var(--accent-red)', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }} disabled={loading}>
            {loading ? '⏳ Please wait...' : tab === 'login' ? '🚀 Sign In' : '✨ Create Account'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-secondary)', fontSize: 13 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)', opacity: 0.5 }} />
            <span style={{ padding: '0 12px' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)', opacity: 0.5 }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              style={{ width: '100%', gap: 12, padding: '12px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" style={{ width: 18, height: 18 }} />
              Continue with Google
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
