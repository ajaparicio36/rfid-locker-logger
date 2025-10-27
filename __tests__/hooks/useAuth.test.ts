/**
 * Tests for useAuth hook
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/services/api';
import { mockAdmin, mockLoginResponse } from '@test/mockData';
import type { ApiResponse } from '@/types/backend';

vi.mock('@/services/api');

describe('useAuth', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth();
    vi.clearAllMocks();
  });

  it('should have initial state', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.admin).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should login successfully', async () => {
    const mockResponse: ApiResponse<typeof mockLoginResponse> = {
      success: true,
      data: mockLoginResponse,
    };
    vi.mocked(authApi.loginAdmin).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useAuth());

    let loginResult: any;
    await act(async () => {
      loginResult = await result.current.login({
        email: 'admin@test.com',
        password: 'password123',
        remember_me: true,
      });
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.admin).toEqual(mockAdmin);
      expect(result.current.token).toBe(mockLoginResponse.token);
      expect(loginResult).toEqual({ success: true, data: mockLoginResponse });
    });
  });

  it('should handle login failure', async () => {
    const mockResponse: ApiResponse<any> = {
      success: false,
      error: { type: 'Unauthorized', message: 'Invalid credentials' },
    };
    vi.mocked(authApi.loginAdmin).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useAuth());

    let loginResult: any;
    await act(async () => {
      loginResult = await result.current.login({
        email: 'wrong@test.com',
        password: 'wrongpass',
        remember_me: false,
      });
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(loginResult).toEqual({ success: false, error: 'Invalid credentials' });
  });

  it('should logout', async () => {
    const { result } = renderHook(() => useAuth());

    // First login
    vi.mocked(authApi.loginAdmin).mockResolvedValue({
      success: true,
      data: mockLoginResponse,
    });

    await act(async () => {
      await result.current.login({
        email: 'admin@test.com',
        password: 'password123',
        remember_me: true,
      });
    });

    expect(result.current.isAuthenticated).toBe(true);

    // Then logout
    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.admin).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it('should setup admin and auto-login', async () => {
    const setupResponse: ApiResponse<typeof mockAdmin> = {
      success: true,
      data: mockAdmin,
    };
    const loginResponse: ApiResponse<typeof mockLoginResponse> = {
      success: true,
      data: mockLoginResponse,
    };

    vi.mocked(authApi.setupAdmin).mockResolvedValue(setupResponse);
    vi.mocked(authApi.loginAdmin).mockResolvedValue(loginResponse);

    const { result } = renderHook(() => useAuth());

    let setupResult: any;
    await act(async () => {
      setupResult = await result.current.setupAdmin({
        name: 'Admin',
        email: 'admin@test.com',
        password: 'password123',
      });
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.admin).toEqual(mockAdmin);
      expect(setupResult).toEqual({ success: true, data: mockLoginResponse });
    });
  });

  it('should verify token', async () => {
    const mockResponse: ApiResponse<typeof mockAdmin> = {
      success: true,
      data: mockAdmin,
    };
    vi.mocked(authApi.verifyToken).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useAuth());

    // Set auth first
    act(() => {
      useAuthStore.getState().setAuth(mockAdmin, 'test-token');
    });

    let isValid;
    await act(async () => {
      isValid = await result.current.verifyToken();
    });

    expect(isValid).toBe(true);
  });

  it('should return false when verifying without token', async () => {
    const { result } = renderHook(() => useAuth());

    let isValid;
    await act(async () => {
      isValid = await result.current.verifyToken();
    });

    expect(isValid).toBe(false);
  });
});
