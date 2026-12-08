import type {
  AuthAction,
  AuthState
} from '../types/auth.types';

export const initialAuthState: AuthState = {
  isAuthenticated: false,
  isInitializing: true,
  user: null,
  accessToken: null
};

export function authReducer(
  state: AuthState,
  action: AuthAction
): AuthState {
  switch (action.type) {
    case 'LOGIN':
    case 'RESTORE':
      return {
        isAuthenticated: true,
        isInitializing: false,
        user: action.payload.user,
        accessToken: action.payload.accessToken
      };

    case 'LOGOUT':
      return {
        isAuthenticated: false,
        isInitializing: false,
        user: null,
        accessToken: null
      };

    case 'INITIALIZED':
      return {
        ...state,
        isInitializing: false
      };

    default:
      return state;
  }
}