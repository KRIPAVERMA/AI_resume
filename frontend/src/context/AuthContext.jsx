import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverWaking, setServerWaking] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        setServerWaking(true);
        const response = await authAPI.getMe();
        setUser(response.data.user);
      } catch (error) {
        console.log('Auth check failed:', error.message);
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setServerWaking(false);
      }
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      setServerWaking(true);
      const response = await authAPI.login({ email, password });
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      toast.success('Login successful!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 
        (error.code === 'ECONNABORTED' ? 'Server is waking up, please try again...' : 'Login failed');
      toast.error(message);
      throw error;
    } finally {
      setServerWaking(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      setServerWaking(true);
      const response = await authAPI.register({ name, email, password });
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      toast.success('Registration successful!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 
        (error.code === 'ECONNABORTED' ? 'Server is waking up, please try again...' : 'Registration failed');
      toast.error(message);
      throw error;
    } finally {
      setServerWaking(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.info('Logged out successfully');
  };

  const value = {
    user,
    loading,
    serverWaking,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
