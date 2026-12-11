import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('codearena_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('codearena_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('codearena_user', JSON.stringify(res.data.user));
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };
    verifyAuth();
  }, [token]);

  const login = async (loginId, password) => {
    const res = await api.post('/auth/login', { login: loginId, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('codearena_token', newToken);
    localStorage.setItem('codearena_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const register = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('codearena_token', newToken);
    localStorage.setItem('codearena_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('codearena_token');
    localStorage.removeItem('codearena_user');
    setToken(null);
    setUser(null);
  };

  const toggleBookmark = async (problemId) => {
    if (!user) return false;
    try {
      const res = await api.post(`/auth/bookmark/${problemId}`);
      const updatedBookmarks = res.data.bookmarks;
      const updatedUser = { ...user, bookmarks: updatedBookmarks };
      setUser(updatedUser);
      localStorage.setItem('codearena_user', JSON.stringify(updatedUser));
      return res.data.bookmarked;
    } catch (err) {
      console.error('Bookmark error:', err);
      return false;
    }
  };

  const updateUserProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('codearena_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        toggleBookmark,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
