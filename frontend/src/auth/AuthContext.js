import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, NODE_API_BASE_URL } from '../config';

// Ensure cookies (Flask session) are sent with all requests for Flask-based features
axios.defaults.withCredentials = true;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { id, email, role }
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Restore session from localStorage or backend on first load
  useEffect(() => {
    const loadMe = async () => {
      try {
        // First, try to restore from localStorage
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setLoading(false);
          return;
        }

        // If no localStorage, try Flask backend session
        const res = await axios.get(`${API_BASE_URL}/auth/me`);
        if (res.data && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Error loading current user', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadMe();
  }, []);

  const login = async (role, creds) => {
    // Guest sessions: allow quick access without credentials
    if (role === 'guest') {
      const guestUser = { id: 'guest', email: null, role: 'guest' };
      setUserWithPersistence(guestUser);
      setAuthError('');
      return { ok: true, role: 'guest' };
    }

    try {
      setAuthError('');

      let url = `${NODE_API_BASE_URL}/auth/${role}/login`;
      let payload = creds;

      // Handle both researcher (email/password) and farmer (name/aadhaar/pattern)
      const res = await axios.post(url, payload);

      const userData = {
        ...res.data,
        role: res.data.role || role
      };

      setUserWithPersistence(userData);
      return { ok: true, role: userData.role };
    } catch (err) {
      console.error('Login failed', err);
      const msg = err.response?.data?.error || 'Login failed. Please check your credentials.';
      setAuthError(msg);
      setUser(null);
      return { ok: false, error: msg };
    }
  };

  const signup = async (role, creds) => {
    try {
      setAuthError('');

      let url = `${NODE_API_BASE_URL}/auth/${role}/signup`;
      const res = await axios.post(url, creds);

      const userData = {
        ...res.data,
        role: res.data.role || role
      };

      setUserWithPersistence(userData);
      return { ok: true, role: userData.role };
    } catch (err) {
      console.error('Signup failed', err);
      const msg = err.response?.data?.error || 'Signup failed. Please try again.';
      setAuthError(msg);
      setUser(null);
      return { ok: false, error: msg };
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API_BASE_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      console.error('Logout failed', err);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  // Wrapper to persist user to localStorage
  const setUserWithPersistence = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
    } else {
      localStorage.removeItem('user');
    }
  };

  const value = {
    user,
    loading,
    authError,
    login,
    signup,
    logout,
    setAuthError,
    // Expose setter so role-specific login screens can mark the user as authenticated
    setUser: setUserWithPersistence,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
