import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import SalesPrediction from './pages/SalesPrediction';
import DemandForecasting from './pages/DemandForecasting';
import AutomatedInsights from './pages/AutomatedInsights';
import Chatbot from './pages/Chatbot';
import AlertSystem from './pages/AlertSystem';
import CustomerAnalytics from './pages/CustomerAnalytics';
import InventoryAnalytics from './pages/InventoryAnalytics';
import WhatIfAnalysis from './pages/WhatIfAnalysis';
import BusinessHealth from './pages/BusinessHealth';
import AdminPanel from './pages/AdminPanel';
import Settings from './pages/Settings';
import './index.css';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 0 30px rgba(59,130,246,0.5)' }}>📊</div>
      <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading Optivio...</div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="main-wrapper">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/prediction" element={<SalesPrediction />} />
            <Route path="/demand" element={<DemandForecasting />} />
            <Route path="/insights" element={<AutomatedInsights />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/alerts" element={<AlertSystem />} />
            <Route path="/customers" element={<CustomerAnalytics />} />
            <Route path="/inventory" element={<InventoryAnalytics />} />
            <Route path="/whatif" element={<WhatIfAnalysis />} />
            <Route path="/health" element={<BusinessHealth />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  console.log("App Mounting...");
  
  useEffect(() => {
    const theme = localStorage.getItem('optivio_theme') || 'light';
    if (theme === 'light') document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
  }, []);

  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginWithRedirect />} />
            <Route path="/*" element={<ProtectedLayout />} />
          </Routes>
          <Toaster 
            position="top-right" 
            toastOptions={{ 
              style: { 
                background: 'var(--bg-card)', 
                color: 'var(--text-primary)', 
                border: '1px solid var(--border)' 
              } 
            }} 
          />
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
}

function LoginWithRedirect() {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return <LoginPage />;
}

export default App;
