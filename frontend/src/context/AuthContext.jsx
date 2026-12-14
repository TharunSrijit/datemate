import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, profileAPI } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('access_token'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refresh_token'));
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('user_email') || '');
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the logged-in user's profile
  const fetchOwnProfile = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setUserProfile(null);
      setLoading(false);
      return;
    }

    try {
      const response = await profileAPI.getOwnProfiles();
      const data = response.data;
      // In DRF, list returns an array; backend confines list to requesting user's own profile
      if (Array.isArray(data) && data.length > 0) {
        setUserProfile(data[0]);
        if (data[0].user_email) {
          setUserEmail(data[0].user_email);
          localStorage.setItem('user_email', data[0].user_email);
        }
      } else {
        setUserProfile(null);
      }
    } catch (_err) {
      // 401 will be intercepted and retried; if it fails, profile is null
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial authentication & profile hydration
  useEffect(() => {
    if (accessToken) {
      fetchOwnProfile();
    } else {
      setLoading(false);
    }

    const handleAutoLogout = () => {
      setAccessToken(null);
      setRefreshToken(null);
      setUserEmail('');
      setUserProfile(null);
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_email');
    };

    window.addEventListener('auth:logout', handleAutoLogout);
    return () => window.removeEventListener('auth:logout', handleAutoLogout);
  }, [accessToken, fetchOwnProfile]);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { access, refresh } = response.data;

    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user_email', email);

    setAccessToken(access);
    setRefreshToken(refresh);
    setUserEmail(email);

    // Fetch own profile immediately
    try {
      const profileRes = await profileAPI.getOwnProfiles();
      const profileData = profileRes.data;
      if (Array.isArray(profileData) && profileData.length > 0) {
        setUserProfile(profileData[0]);
      } else {
        setUserProfile(null);
      }
    } catch (_e) {
      setUserProfile(null);
    }

    return response.data;
  };

  const signup = async (payload) => {
    const response = await authAPI.signup(payload);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_email');
    setAccessToken(null);
    setRefreshToken(null);
    setUserEmail('');
    setUserProfile(null);
  };

  const deleteAccount = async () => {
    const response = await authAPI.deleteAccount();
    logout();
    return response.data;
  };

  const value = {
    isAuthenticated: Boolean(accessToken),
    accessToken,
    refreshToken,
    userEmail,
    userProfile,
    loading,
    login,
    signup,
    logout,
    deleteAccount,
    refreshProfile: fetchOwnProfile,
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
