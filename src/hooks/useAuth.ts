/**
 * useAuth Hook
 * 
 * Provides authentication utilities and state
 */

import { useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/services/api';
import type { LoginRequest, AdminSetupRequest } from '@/types/backend';

export function useAuth() {
  const { admin, token, isAuthenticated, setAuth, clearAuth } = useAuthStore();

  const login = useCallback(async (request: LoginRequest) => {
    const response = await authApi.loginAdmin(request);
    
    if (response.success && response.data) {
      setAuth(response.data.admin, response.data.token, request.remember_me);
      return { success: true, data: response.data };
    }
    
    return { 
      success: false, 
      error: response.error?.message || 'Login failed' 
    };
  }, [setAuth]);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const setupAdmin = useCallback(async (request: AdminSetupRequest) => {
    const response = await authApi.setupAdmin(request);
    
    if (response.success && response.data) {
      // Auto-login after setup
      const loginResponse = await authApi.loginAdmin({
        email: request.email,
        password: request.password,
        remember_me: true,
      });

      if (loginResponse.success && loginResponse.data) {
        setAuth(loginResponse.data.admin, loginResponse.data.token, true);
        return { success: true, data: loginResponse.data };
      }
    }
    
    return { 
      success: false, 
      error: response.error?.message || 'Setup failed' 
    };
  }, [setAuth]);

  const verifyToken = useCallback(async () => {
    if (!token) return false;

    const response = await authApi.verifyToken(token);
    return response.success;
  }, [token]);

  return {
    admin,
    token,
    isAuthenticated,
    login,
    logout,
    setupAdmin,
    verifyToken,
  };
}
