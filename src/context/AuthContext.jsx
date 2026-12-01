import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { rememberToken, clearToken } from '../api/tokenStore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if session exists on initial load
  const checkAuth = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.data.twoFactorRequired) return { success: false, twoFactor: true, ticket: res.data.data.ticket };
      rememberToken(res.data.data.token);
      setUser(res.data.data.user);
      return { success: true, user: res.data.data.user };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Login failed';
      setError(message);
      return { success: false, message };
    }
  };

  const register = async (name, email, password, accountType = 'owner') => {
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password, accountType });
      rememberToken(res.data.data.token);
      setUser(res.data.data.user);
      return { success: true, user: res.data.data.user };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Registration failed';
      setError(message);
      return { success: false, message };
    }
  };

  const loginWithGoogle = async (credential, accountType = 'owner') => {
    setError(null);
    try {
      const res = await api.post('/auth/google', { credential, accountType });
      if (res.data.data.twoFactorRequired) return { success: false, twoFactor: true, ticket: res.data.data.ticket };
      rememberToken(res.data.data.token);
      setUser(res.data.data.user);
      return { success: true, user: res.data.data.user };
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Google authentication failed';
      setError(message);
      return { success: false, message };
    }
  };

  // Second step of a login (code from the app, or a recovery code)
  const verifyTwoFactor = async (ticket, code) => {
    try {
      const res = await api.post('/auth/2fa/verify', { ticket, code });
      rememberToken(res.data.data.token);
      setUser(res.data.data.user);
      return { success: true, user: res.data.data.user };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'That did not work. Please try again.', status: err.response?.status };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearToken();
      setUser(null);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.patch('/users/me', profileData);
      setUser(res.data.data.user);
      return { success: true, user: res.data.data.user };
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to update profile';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        loginWithGoogle,
        verifyTwoFactor,
        logout,
        updateProfile,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
