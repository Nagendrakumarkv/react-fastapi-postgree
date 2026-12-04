export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
}

export type AuthAction =
  | {
      type: 'LOGIN';
      payload: AuthUser;
    }
  | {
      type: 'LOGOUT';
    };