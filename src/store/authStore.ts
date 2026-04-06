import { create } from 'zustand';
import { User, AuthTokens, LoginCredentials, RegisterCredentials } from '../types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tokens: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  
  login: async (credentials: LoginCredentials) => {
    set({ loading: true, error: null });
    try {
      // TODO: Make API call to login endpoint
      console.log('Login with:', credentials);
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },
  
  register: async (credentials: RegisterCredentials) => {
    set({ loading: true, error: null });
    try {
      // TODO: Make API call to register endpoint
      console.log('Register with:', credentials);
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },
  
  logout: () => {
    set({ user: null, tokens: null, isAuthenticated: false });
  },
  
  setUser: (user: User) => {
    set({ user, isAuthenticated: true });
  },
  
  clearError: () => {
    set({ error: null });
  },
}));
