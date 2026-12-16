import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoProvider, createKeycloakProvider } from './authProviders.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const authMode = import.meta.env.VITE_AUTH_MODE || 'demo';

  const provider = useMemo(() => {
    if (authMode === 'keycloak') {
      return createKeycloakProvider({
        url: import.meta.env.VITE_KEYCLOAK_URL,
        realm: import.meta.env.VITE_KEYCLOAK_REALM,
        clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
      });
    }
    return createDemoProvider();
  }, [authMode]);

  const [state, setState] = useState({
    loading: true,
    authenticated: false,
    username: 'gebruiker 1',
    error: null,
  });

  useEffect(() => {
    let active = true;
    provider
      .init()
      .then((user) => {
        if (active) setState({ loading: false, error: null, ...user });
      })
      .catch((err) => {
        if (active) {
          setState({
            loading: false,
            authenticated: false,
            username: '',
            error: err?.message || 'Keycloak authenticatie mislukt',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [provider]);

  const logout = useCallback(() => provider.logout(), [provider]);

  const value = useMemo(
    () => ({ ...state, mode: provider.mode, logout }),
    [state, provider.mode, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth moet binnen AuthProvider worden gebruikt');
  return ctx;
}
