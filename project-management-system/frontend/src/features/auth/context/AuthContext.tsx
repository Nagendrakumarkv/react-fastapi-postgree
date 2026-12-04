import {
  createContext,
  useContext,
  useReducer,
  type ReactNode
} from 'react';

import {
  authReducer,
  initialAuthState
} from './auth.reducer';

import type { AuthUser } from '../types/auth.types';

interface AuthContextValue {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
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

  function login(user: AuthUser) {
    dispatch({
      type: 'LOGIN',
      payload: user
    });
  }

  function logout() {
    dispatch({
      type: 'LOGOUT'
    });
  }

  const value: AuthContextValue = {
    isAuthenticated: state.isAuthenticated,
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
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}