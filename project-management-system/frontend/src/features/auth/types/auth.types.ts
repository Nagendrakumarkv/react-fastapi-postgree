export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: AuthUser | null;
  accessToken: string | null;
}

export type AuthAction =
  | {
      type: 'LOGIN';
      payload: {
        user: AuthUser;
        accessToken: string;
      };
    }
  | {
      type: 'RESTORE';
      payload: {
        user: AuthUser;
        accessToken: string;
      };
    }
  | {
      type: 'LOGOUT';
    }
  | {
      type: 'INITIALIZED';
    };