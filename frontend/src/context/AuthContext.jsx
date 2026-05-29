import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and verify user session on mount
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.success) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
          }
        } catch (err) {
          console.error("Session verification failed, logging out:", err);
          logoutLocal();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success) {
        const { access_token, refresh_token, user: userData } = res.data;
        localStorage.setItem('access_token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        toast.success(res.message || 'Login successful!');
        return { success: true, user: userData };
      }
    } catch (err) {
      const msg = err.message || 'Invalid email or password';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const registerUser = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      if (res.success) {
        toast.success(res.message || 'Registration successful!');
        return { success: true, data: res.data };
      }
    } catch (err) {
      const msg = err.message || 'Registration failed';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const verifyOTP = async (key, code) => {
    try {
      const res = await api.post('/auth/verify-otp', { key, code });
      if (res.success) {
        toast.success('Verification successful!');
        return { success: true };
      }
    } catch (err) {
      const msg = err.message || 'Verification failed. Invalid OTP.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const resendOTP = async (key) => {
    try {
      const res = await api.post('/auth/resend-otp', { key });
      if (res.success) {
        toast.success('Verification OTP resent!');
        return { success: true };
      }
    } catch (err) {
      toast.error(err.message || 'Failed to resend OTP');
      return { success: false };
    }
  };

  const logoutLocal = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        await api.post('/auth/logout', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (err) {
      console.error("Logout API call failed, deactivating locally:", err);
    } finally {
      logoutLocal();
      toast.success('Logged out successfully');
    }
  };

  const value = {
    user,
    setUser,
    loading,
    login,
    logout,
    registerUser,
    verifyOTP,
    resendOTP,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
