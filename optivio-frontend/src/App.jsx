import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import SalesPrediction from './pages/SalesPrediction';
import DemandForecasting from './pages/DemandForecasting';
import AutomatedInsights from './pages/AutomatedInsights';

import AlertSystem from './pages/AlertSystem';
import CustomerAnalytics from './pages/CustomerAnalytics';
import InventoryAnalytics from './pages/InventoryAnalytics';
import WhatIfAnalysis from './pages/WhatIfAnalysis';
import BusinessHealth from './pages/BusinessHealth';
import AdminPanel from './pages/AdminPanel';
import Settings from './pages/Settings';
import ShopPage from './pages/ShopPage';
import StockManagement from './pages/StockManagement';
import CustomerOrdersAdmin from './pages/CustomerOrdersAdmin';
import './index.css';

// Route guard: blocks customers from admin-only routes
function RoleRoute({ element, adminOnly = false }) {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return element;
}

function ProtectedLayout() {
  const { user, loading, fetchProfile } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  // Actively verify session validity on mount to prevent being stuck in a dead session
  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 0 30px rgba(59,130,246,0.5)' }}>📊</div>
      <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading Optivio...</div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-layout">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">
          <Routes>
            {/* ── Shared routes (all logged-in users) ── */}
            <Route path="/dashboard" element={isAdmin ? <Dashboard /> : <CustomerDashboard />} />
            <Route path="/shop"      element={<ShopPage />} />
            <Route path="/settings"  element={<Settings />} />

            {/* ── Admin-only routes ── */}
            <Route path="/prediction"      element={<RoleRoute element={<SalesPrediction />}      adminOnly />} />
            <Route path="/demand"          element={<RoleRoute element={<DemandForecasting />}     adminOnly />} />
            <Route path="/insights"        element={<RoleRoute element={<AutomatedInsights />}     adminOnly />} />
            <Route path="/alerts"          element={<RoleRoute element={<AlertSystem />}           adminOnly />} />
            <Route path="/customers"       element={<RoleRoute element={<CustomerAnalytics />}     adminOnly />} />
            <Route path="/inventory"       element={<RoleRoute element={<InventoryAnalytics />}    adminOnly />} />
            <Route path="/whatif"          element={<RoleRoute element={<WhatIfAnalysis />}        adminOnly />} />
            <Route path="/health"          element={<RoleRoute element={<BusinessHealth />}        adminOnly />} />
            <Route path="/admin"           element={<RoleRoute element={<AdminPanel />}            adminOnly />} />
            <Route path="/stock"           element={<RoleRoute element={<StockManagement />}       adminOnly />} />
            <Route path="/customer-orders" element={<RoleRoute element={<CustomerOrdersAdmin />}   adminOnly />} />

            {/* Default */}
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
