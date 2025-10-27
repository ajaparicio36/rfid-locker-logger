/**
 * Authentication Store
 * 
 * Manages admin authentication state and JWT token
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Admin } from '@/types/backend';
import { config } from '@/config/env';

interface AuthState {
  admin: Admin | null;
  token: string | null;
  isAuthenticated: boolean;
  
  // Actions
  setAuth: (admin: Admin, token: string) => void;
  clearAuth: () => void;
  updateAdmin: (admin: Admin) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,

      setAuth: (admin, token) => 
        set({ admin, token, isAuthenticated: true }),

      clearAuth: () => 
        set({ admin: null, token: null, isAuthenticated: false }),

      updateAdmin: (admin) => 
        set({ admin }),
    }),
    {
      name: config.authTokenKey,
      partialize: (state) => ({ 
        admin: state.admin, 
        token: state.token,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);
