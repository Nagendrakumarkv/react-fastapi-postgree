import type {
  AuthAction,
  AuthState
} from '../types/auth.types';

export const initialAuthState: AuthState = {
  isAuthenticated: false,
  user: null
};

export function authReducer(
  state: AuthState,
  action: AuthAction
): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        isAuthenticated: true,
        user: action.payload
      };

    case 'LOGOUT':
      return {
        isAuthenticated: false,
        user: null
      };

    default:
      return state;
  }
}