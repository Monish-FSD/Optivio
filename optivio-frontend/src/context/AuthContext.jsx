import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
const SESSION_KEY = 'optivio_session';

const API = 'http://localhost:8080/api/auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage on page load
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (session) setUser(session);
    setLoading(false);
  }, []);

  /**
   * LOGIN — verifies email + password against the Spring Boot backend (SQL DB).
   */
  const login = async (email, password, expectedRole) => {
    try {
      const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (res.ok) {
        if (data.requiresEmailVerification || data.requires2FA) {
          return { success: true, ...data };
        }
        
        // ── Portal-role mismatch check BEFORE setting session ──
        const returnedRole = (data.role || '').toLowerCase();
        if (expectedRole && returnedRole && expectedRole !== returnedRole) {
          const properPortal = returnedRole === 'admin' ? 'Admin Portal' : 'Customer Portal';
          return { success: false, error: `❌ Wrong portal. Please use the ${properPortal} to sign in.` };
        }

        // Validation passed, set session
        const session = { email, name: data.name, role: data.role, token: data.token };
        setUser(session);
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return { success: true };
      }

      return { success: false, error: data.error || 'Invalid email or password' };
    } catch (e) {
      console.error('Login network error:', e);
      return { success: false, error: 'Cannot connect to server.' };
    }
  };

  // Helper: log out without confirm (used internally for portal mismatch)
  const silentLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  // verifyEmail removed - no longer required

  const verify2FA = async (email, code) => {
    try {
      const res = await fetch(`${API}/verify-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (res.ok) {
        const session = { email, name: data.name, role: data.role, token: data.token };
        setUser(session);
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Network error.' };
    }
  };

  /**
   * SIGNUP — registers user in the Spring Boot backend (SQL DB).
   */
  const signup = async (name, email, password, phone, company, role = 'USER') => {
    try {
      const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, company, role: role.toUpperCase() })
      });

      const data = await res.json();
      if (res.status === 201 || res.ok) {
        // If backend returned a token directly (email service down → auto-verified),
        // set the session so the user is immediately logged in.
        if (data.token) {
          const session = { email, name: data.name, role: data.role, token: data.token };
          setUser(session);
          localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        }
        return { success: true, ...data };
      }
      return { success: false, error: data.error || 'Registration failed' };
    } catch (e) {
      return { success: false, error: 'Cannot connect to server.' };
    }
  };

  const googleLogin = async (idToken, expectedRole) => {
    try {
      const res = await fetch(`${API}/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, expectedRole })
      });
      const data = await res.json();
      if (res.ok) {
        // ── Portal-role mismatch check BEFORE setting session ──
        const returnedRole = (data.role || '').toLowerCase();
        if (expectedRole && returnedRole && expectedRole !== returnedRole) {
          const properPortal = returnedRole === 'admin' ? 'Admin Portal' : 'Customer Portal';
          return { success: false, error: `❌ Wrong portal. Please use the ${properPortal} to sign in.` };
        }

        const session = { 
          email: data.email, 
          name: data.name, 
          role: data.role, 
          token: data.token,
          profilePicture: data.profilePicture 
        };
        setUser(session);
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: 'Network error.' };
    }
  };

  const updateProfile = async (updates) => {
    if (!user?.token) return;
    try {
      const res = await fetch('http://localhost:8080/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const updatedUser = await res.json();
        const newSession = { ...user, name: updatedUser.name, profilePicture: updatedUser.profilePicture };
        setUser(newSession);
        localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
        return { success: true, user: updatedUser };
      }
      return { success: false };
    } catch (e) {
      return { success: false };
    }
  };

  const fetchProfile = async () => {
    if (!user?.token) return;
    try {
      const res = await fetch('http://localhost:8080/api/users/profile', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        return await res.json();
      } else if (res.status === 401 || res.status === 403) {
        // Token is invalid/expired -> force logout to break endless redirect loop
        console.warn('Session expired. Logging out automatically.');
        silentLogout();
      }
    } catch (e) {
      console.error('Failed to fetch profile:', e);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, signup, logout, silentLogout, verify2FA, updateProfile, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
