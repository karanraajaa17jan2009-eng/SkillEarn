import { createContext, useCallback, useEffect, useState } from 'react';
import * as authApi from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('skillearn_user') || 'null'));
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('skillearn_access_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        if (!accessToken) {
          const response = await authApi.refresh();
          setAccessToken(response.data.accessToken);
          localStorage.setItem('skillearn_access_token', response.data.accessToken);
        }
      } catch {
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  async function signIn(credentials) {
    const response = await authApi.login(credentials);
    setUser(response.data.user);
    setAccessToken(response.data.accessToken);
    localStorage.setItem('skillearn_user', JSON.stringify(response.data.user));
    localStorage.setItem('skillearn_access_token', response.data.accessToken);
    return response.data;
  }

  async function signOut() {
    await authApi.logout().catch(() => undefined);
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('skillearn_user');
    localStorage.removeItem('skillearn_access_token');
  }

  const completeOAuth = useCallback((token, authenticatedUser) => {
    setUser(authenticatedUser);
    setAccessToken(token);
    localStorage.setItem('skillearn_user', JSON.stringify(authenticatedUser));
    localStorage.setItem('skillearn_access_token', token);
  }, []);

  return <AuthContext.Provider value={{ user, accessToken, loading, signIn, signOut, completeOAuth }}>{children}</AuthContext.Provider>;
}

export { AuthContext };
