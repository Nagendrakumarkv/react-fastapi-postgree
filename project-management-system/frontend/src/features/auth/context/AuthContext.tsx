import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode
} from 'react';

import {
  authReducer,
  initialAuthState
} from './auth.reducer';

import { authService } from '../../../services/api/auth.service';
import { refreshAccessToken } from '../../../services/api/refresh-client';
import { tokenManager } from '../../../services/api/token-manager';

import type { AuthUser } from '../types/auth.types';

interface AuthContextValue {
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(
    authReducer,
    initialAuthState
  );

  const restoreSession = useCallback(async () => {
    try {
      const response = await refreshAccessToken();

      tokenManager.setAccessToken(response.access_token);

      dispatch({
        type: 'RESTORE',
        payload: {
          user: response.user,
          accessToken: response.access_token
        }
      });
    } catch {
      tokenManager.clearAccessToken();
      dispatch({ type: 'INITIALIZED' });
    }
  }, []);

  useEffect(() => {
    void restoreSession();

    function handleSessionExpired() {
      tokenManager.clearAccessToken();
      dispatch({ type: 'LOGOUT' });
    }

    window.addEventListener(
      'auth:session-expired',
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        'auth:session-expired',
        handleSessionExpired
      );
    };
  }, [restoreSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await authService.login({
        email,
        password
      });

      tokenManager.setAccessToken(response.access_token);

      dispatch({
        type: 'LOGIN',
        payload: {
          user: response.user,
          accessToken: response.access_token
        }
      });
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      tokenManager.clearAccessToken();
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const value: AuthContextValue = {
    isAuthenticated: state.isAuthenticated,
    isInitializing: state.isInitializing,
    user: state.user,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}