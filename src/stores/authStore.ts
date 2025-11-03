/**
 * Authentication Store
 * 
 * Manages admin authentication state and JWT token
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Admin } from '@/types/backend';
import { config } from '@/config/env';

interface AuthState {
  admin: Admin | null;
  token: string | null;
  isAuthenticated: boolean;
  rememberMe: boolean;
  
  // Actions
  setAuth: (admin: Admin, token: string, rememberMe?: boolean) => void;
  clearAuth: () => void;
  updateAdmin: (admin: Admin) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,
      rememberMe: false,

      setAuth: (admin, token, rememberMe = false) => 
        set({ admin, token, isAuthenticated: true, rememberMe }),

      clearAuth: () => 
        set({ admin: null, token: null, isAuthenticated: false, rememberMe: false }),

      updateAdmin: (admin) => 
        set({ admin }),
    }),
    {
      name: config.authTokenKey,
      storage: createJSONStorage(() => {
        // Use a custom storage that checks rememberMe flag
        return {
          getItem: (name) => {
            const str = localStorage.getItem(name);
            if (!str) return null;
            
            const { state } = JSON.parse(str);
            // If rememberMe was false, clear on app restart
            if (state && !state.rememberMe) {
              localStorage.removeItem(name);
              return null;
            }
            return str;
          },
          setItem: (name, value) => {
            localStorage.setItem(name, value);
          },
          removeItem: (name) => {
            localStorage.removeItem(name);
          },
        };
      }),
      partialize: (state) => ({ 
        admin: state.admin, 
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        rememberMe: state.rememberMe
      }),
    }
  )
);
