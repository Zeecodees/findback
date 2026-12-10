import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;

  login: (
    email: string,
    password: string,
    role?: UserRole
  ) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
  }>;

  register: (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword?: string;
    campusId: string;
    campusName?: string;
    cityId?: string;
  }) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
  }>;

  logout: () => void;
  updateUserProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('findback_token')
  );

  const [loading, setLoading] = useState<boolean>(true);

  // Restore authenticated session
  useEffect(() => {
    const savedUser = localStorage.getItem('findback_user');
    const savedToken = localStorage.getItem('findback_token');

    if (savedUser && savedToken) {
      try {
        // Verify token expiry if payload has exp
        const parts = savedToken.split('.');
        if (parts.length === 3) {
          const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
          const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
          const payload = JSON.parse(atob(padded));
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            localStorage.removeItem('findback_user');
            localStorage.removeItem('findback_token');
            setUser(null);
            setToken(null);
            setLoading(false);
            return;
          }
        }
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setToken(savedToken);
      } catch (e) {
        localStorage.removeItem('findback_user');
        localStorage.removeItem('findback_token');
        setUser(null);
        setToken(null);
      }
    } else {
      setUser(null);
      setToken(null);
    }

    setLoading(false);
  }, []);

  // Listen for auth-expired event dispatched on 401
  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('findback:auth-expired', handleAuthExpired);
    return () => {
      window.removeEventListener('findback:auth-expired', handleAuthExpired);
    };
  }, []);

  // LOGIN
  const login = async (
    email: string,
    password: string,
    role?: UserRole
  ): Promise<{
    success: boolean;
    message?: string;
    user?: User;
  }> => {
    try {
      const payload: Record<string, any> = { email, password };
      if (role) {
        payload.role = role;
      }

      const res = await fetch(`${API_BASE}/auth/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data && data.success && data.user) {
        setUser(data.user);
        setToken(data.token);

        localStorage.setItem(
          'findback_user',
          JSON.stringify(data.user)
        );

        localStorage.setItem('findback_token', data.token);

        return {
          success: true,
          user: data.user,
        };
      }

      return {
        success: false,
        message: data?.message || 'Invalid email or password.',
      };
    } catch (err) {
      console.error('Login error:', err);

      return {
        success: false,
        message:
          'Unable to connect to the backend server. Please verify PHP backend is running on http://localhost:8000 and MongoDB is active.',
      };
    }
  };

  // REGISTER
  const register = async (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword?: string;
    campusId: string;
    campusName?: string;
    cityId?: string;
  }): Promise<{
    success: boolean;
    message?: string;
    user?: User;
  }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/register.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const resData = await res.json().catch(() => null);

      if (res.ok && resData && resData.success && resData.user) {
        setUser(resData.user);
        setToken(resData.token);

        localStorage.setItem(
          'findback_user',
          JSON.stringify(resData.user)
        );

        localStorage.setItem(
          'findback_token',
          resData.token
        );

        return {
          success: true,
          user: resData.user,
        };
      }

      return {
        success: false,
        message:
          resData?.message ||
          'Registration failed. Email may already be in use.',
      };
    } catch (err) {
      console.error('Registration error:', err);

      return {
        success: false,
        message:
          'Unable to connect to the backend server for registration.',
      };
    }
  };

  // LOGOUT
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('findback_user');
    localStorage.removeItem('findback_token');
  };

  // UPDATE USER PROFILE
  const updateUserProfile = (data: Partial<User>) => {
    if (user) {
      const updated = {
        ...user,
        ...data,
      };

      setUser(updated);

      localStorage.setItem(
        'findback_user',
        JSON.stringify(updated)
      );
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!(user && token),
        isAdmin: user?.role === 'admin',
        loading,
        login,
        register,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};    