import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

const SECTIONS = [
  { id: 'profile', icon: '👤', label: 'User Profile' },
  { id: 'security', icon: '🔐', label: 'Security' }
];

export default function Settings() {
  const { user, updateProfile, fetchProfile } = useAuth();
  const { clearData } = useData();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [pwd, setPwd] = useState({ current: '', new: '', confirm: '' });
  const [profileData, setProfileData] = useState({ 
    name: '', email: '', phone: '', company: '', profilePicture: '', twoFactorEnabled: false 
  });

  useEffect(() => {
    const loadProfile = async () => {
      const data = await fetchProfile();
      if (data) setProfileData(data);
    };
    loadProfile();
  }, []);

  const saveSettings = async () => {
    setSaving(true);
    const res = await updateProfile(profileData);
    if (res.success) {
      toast.success('Settings saved to database!');
    } else {
      toast.error('Failed to save settings');
    }
    setSaving(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, profilePicture: reader.result });
        toast.success('Profile picture updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h3 style={{ marginBottom: 20 }}>👤 User Profile Settings</h3>
            <div className="flex-stack-mobile" style={{ display: 'flex', gap: 24, marginBottom: 24, alignItems: 'center' }}>
              <div style={{ 
                width: 80, height: 80, borderRadius: '50%', 
                background: profileData.profilePicture ? `url(${profileData.profilePicture}) center/cover` : 'var(--gradient-primary)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, 
                color: 'white', border: '2px solid var(--accent-primary)' 
              }}>
                {!profileData.profilePicture && (profileData.name?.[0] || 'U')}
              </div>
              <div>
                <input type="file" id="pic_upload" hidden accept="image/*" onChange={handleImageUpload} />
                <button className="btn btn-secondary btn-sm" style={{ marginBottom: 8 }} onClick={() => document.getElementById('pic_upload').click()}>Upload New Picture</button>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>JPG or PNG. Max size of 800K</div>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" value={profileData.email} disabled style={{ opacity: 0.6 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" value={profileData.phone || ''} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} placeholder="+91 ..." />
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input className="form-control" value={profileData.company || ''} onChange={(e) => setProfileData({...profileData, company: e.target.value})} placeholder="Acme Inc" />
              </div>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '20px 0' }} />
            <button className="btn btn-primary" onClick={saveSettings}>{saving ? 'Saving...' : 'Save Profile Changes'}</button>
          </motion.div>
        );

      case 'security':
        return (
          <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h3 style={{ marginBottom: 20 }}>🔐 Security Settings</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input className="form-control" type="password" value={pwd.current} onChange={e => setPwd({...pwd, current: e.target.value})} placeholder="••••••••" />
              </div>
              <div />
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input className="form-control" type="password" value={pwd.new} onChange={e => setPwd({...pwd, new: e.target.value})} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input className="form-control" type="password" value={pwd.confirm} onChange={e => setPwd({...pwd, confirm: e.target.value})} placeholder="••••••••" />
              </div>
            </div>
            <button className="btn btn-secondary" onClick={() => toast.success('Password update functionality coming soon!')}>Update Password</button>

            <h4 style={{ marginTop: 30, marginBottom: 16 }}>Two-Factor Authentication (2FA)</h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, background: 'var(--glass)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600 }}>Enable 2FA 🔥</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Secure your account with a 6-digit pin on login.</div>
              </div>
              <button 
                className={`btn ${profileData.twoFactorEnabled ? 'btn-danger' : 'btn-primary'} btn-sm`}
                onClick={() => {
                  const newState = !profileData.twoFactorEnabled;
                  setProfileData({...profileData, twoFactorEnabled: newState});
                  toast.success(newState ? '2FA Enabled!' : '2FA Disabled.');
                }}
              >
                {profileData.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
              </button>
            </div>

            <h4 style={{ marginTop: 30, marginBottom: 16 }}>Data Management</h4>
            <button className="btn btn-danger btn-sm" onClick={() => { clearData(); toast.success('Dashboard data cleared.'); }}>Reset All Uploaded Data</button>
          </motion.div>
        );
        default: return null;
    }
  };

  return (
    <div className="flex-stack-mobile" style={{ display: 'flex', gap: 24, minHeight: '70vh' }}>
      <motion.div className="card settings-sidebar-nav" style={{ width: 260, flexShrink: 0, padding: 12, height: 'max-content' }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, padding: '0 12px' }}>Account Control</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {SECTIONS.map(sec => (
            <button
              key={sec.id}
              onClick={() => setActiveTab(sec.id)}
              style={{
                position: 'relative',
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: 'none',
                background: 'transparent',
                color: activeTab === sec.id ? 'white' : 'var(--text-secondary)',
                borderRadius: 8, fontSize: 14, fontWeight: 600, textAlign: 'left', cursor: 'pointer', transition: 'color 0.2s',
                zIndex: 1
              }}
            >
              {activeTab === sec.id && (
                <motion.div
                  layoutId="settingsTabIndicator"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  style={{ position: 'absolute', inset: 0, background: 'var(--gradient-primary)', borderRadius: 8, zIndex: -1 }}
                />
              )}
              <span style={{ fontSize: 18 }}>{sec.icon}</span>
              {sec.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div className="card" style={{ flex: 1, overflow: 'hidden' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
