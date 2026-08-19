import { createContext, useState, useEffect, useContext } from 'react';
import API from '../utils/api';

// Create the core context container object asset link
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🛡️ SECURITY STEP: On initial boot, reconstruct user session if a token exists
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = localStorage.getItem('hc_user');
        const storedToken = localStorage.getItem('hc_token');

        if (storedUser && storedToken) {
          // Parse stringified database data profile safely back into app memory
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Authorization synchronization error:', error);
        localStorage.clear(); // Wipe corrupted storage data to avoid memory leaks
      } finally {
        setLoading(false); // Authentication evaluation completed
      }
    };

    initializeAuth();
  }, []);

  // @action    Secure User Registration Flow
  const signup = async (name, email, password, role) => {
    try {
      const response = await API.post('/auth/signup', { name, email, password, role });
      const { token, data } = response.data;

      // Persist credentials inside local browser storage frames securely
      localStorage.setItem('hc_token', token);
      localStorage.setItem('hc_user_role', data.user.role);
      localStorage.setItem('hc_user', JSON.stringify(data.user));

      setUser(data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please check input types.'
      };
    }
  };

  // @action    Secure User Authentication Login Flow
  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const { token, data } = response.data;

      localStorage.setItem('hc_token', token);
      localStorage.setItem('hc_user_role', data.user.role);
      localStorage.setItem('hc_user', JSON.stringify(data.user));

      setUser(data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid authorization credentials provided.'
      };
    }
  };

  // @action    Secure Application Logout Flow
  const logout = () => {
    localStorage.clear(); // Purge all tokens and keys from browser memory instantly
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom Hook to allow child components to safely tap into the auth memory pool instantly
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be consumed strictly within an active AuthProvider wrapper framework.');
  }
  return context;
};
