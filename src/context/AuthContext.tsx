import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signupApi, 
  loginApi, 
  googleLoginApi, 
  logoutApi, 
  fetchMeApi,
  updateProfileApi,
  updateThemeApi,
  updatePasswordApi,
  logoutAllApi
} from '../utils/apiClient';

interface User {
  id?: string;
  name: string;
  email: string;
  avatar_url?: string | null;
  theme_preference?: 'system' | 'light' | 'dark';
  last_login?: string;
  created_at?: string;
  google_id?: string | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  signup: (name: string, email: string, password: string) => Promise<any>;
  googleLogin: (name: string, email: string, googleId: string, avatarUrl?: string) => Promise<any>;
  logout: () => void;
  updateProfile: (name: string, avatarUrl?: string | null) => Promise<any>;
  updateTheme: (themePreference: 'system' | 'light' | 'dark') => Promise<any>;
  updatePassword: (oldPassword: string, newPassword: string) => Promise<any>;
  logoutAll: () => Promise<any>;
  refreshMe: () => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Apply theme class to HTML element
  const applyTheme = (theme: 'system' | 'light' | 'dark') => {
    let resolvedTheme: 'light' | 'dark' = 'dark';
    if (theme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolvedTheme = systemPrefersDark ? 'dark' : 'light';
    } else {
      resolvedTheme = theme;
    }

    if (resolvedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  };

  // Sync theme changes
  useEffect(() => {
    if (user && user.theme_preference) {
      applyTheme(user.theme_preference);
      localStorage.setItem('agentiq_theme', user.theme_preference);
    } else {
      const savedTheme = localStorage.getItem('agentiq_theme') as 'system' | 'light' | 'dark' || 'dark';
      applyTheme(savedTheme);
    }
  }, [user]);

  // Restore session on startup
  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem('agentiq_jwt_token');
      if (token) {
        try {
          const userData = await fetchMeApi();
          setUser(userData);
        } catch (e) {
          console.warn('Failed to restore session, token might be invalid or expired', e);
          localStorage.removeItem('agentiq_jwt_token');
          localStorage.removeItem('agentiq_user');
        }
      }
      setLoading(false);
    }
    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await loginApi(email, password);
    setUser(data.user);
    return data;
  };

  const signup = async (name: string, email: string, password: string) => {
    const data = await signupApi(name, email, password);
    setUser(data.user);
    return data;
  };

  const googleLogin = async (name: string, email: string, googleId: string, avatarUrl?: string) => {
    const data = await googleLoginApi(name, email, googleId, avatarUrl);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    logoutApi();
    setUser(null);
  };

  const updateProfile = async (name: string, avatarUrl?: string | null) => {
    const data = await updateProfileApi(name, avatarUrl);
    setUser(data);
    return data;
  };

  const updateTheme = async (themePreference: 'system' | 'light' | 'dark') => {
    const data = await updateThemeApi(themePreference);
    setUser(prev => prev ? { ...prev, theme_preference: themePreference } : null);
    applyTheme(themePreference);
    return data;
  };

  const updatePassword = async (oldPassword: string, newPassword: string) => {
    return updatePasswordApi(oldPassword, newPassword);
  };

  const logoutAll = async () => {
    const res = await logoutAllApi();
    logout();
    return res;
  };

  const refreshMe = async () => {
    const userData = await fetchMeApi();
    setUser(userData);
    return userData;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      signup, 
      googleLogin, 
      logout,
      updateProfile,
      updateTheme,
      updatePassword,
      logoutAll,
      refreshMe
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
