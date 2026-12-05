import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextValue';
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');
  const [authSuccessMessage, setAuthSuccessMessage] = useState('');

  const handleUnauthorized = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setAuthSuccessMessage('');
    setSessionNotice('Your session has expired or is invalid. Please sign in again.');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  // Verify any saved JWT on initial load / page refresh
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) {
          setIsInitializing(false);
        }
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (isMounted) {
          setUser(data.user);
          setSessionNotice('');
        }
      } catch (err) {
        if (isMounted) {
          clearStoredToken();
          setUser(null);
          if (err?.status === 401) {
            setSessionNotice('Your session has expired or is invalid. Please sign in again.');
          }
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  const register = async ({ name, email, password }) => {
    const data = await registerUser({ name, email, password });
    setStoredToken(data.token);
    setUser(data.user);
    setSessionNotice('');
    setAuthSuccessMessage('Account created successfully. Welcome to ApplyTrack!');
    return data;
  };

  const login = async ({ email, password }) => {
    const data = await loginUser({ email, password });
    setStoredToken(data.token);
    setUser(data.user);
    setSessionNotice('');
    setAuthSuccessMessage('Signed in successfully. Welcome back!');
    return data;
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
    setSessionNotice('');
    setAuthSuccessMessage('');
  };

  const clearSessionNotice = () => setSessionNotice('');
  const clearAuthSuccessMessage = () => setAuthSuccessMessage('');

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isInitializing,
    sessionNotice,
    authSuccessMessage,
    register,
    login,
    logout,
    clearSessionNotice,
    clearAuthSuccessMessage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
