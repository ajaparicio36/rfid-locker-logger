/**
 * Tests for Authentication Store
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '@/stores/authStore';
import { mockAdmin } from '@test/mockData';

describe('Auth Store', () => {
  beforeEach(() => {
    // Clear store before each test
    useAuthStore.getState().clearAuth();
    // Clear localStorage to prevent persistence issues in tests
    localStorage.clear();
  });

  it('should have initial state', () => {
    const state = useAuthStore.getState();
    expect(state.admin).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.rememberMe).toBe(false);
  });

  it('should set authentication', () => {
    const { setAuth } = useAuthStore.getState();
    const token = 'test-token-123';

    setAuth(mockAdmin, token);

    const state = useAuthStore.getState();
    expect(state.admin).toEqual(mockAdmin);
    expect(state.token).toBe(token);
    expect(state.isAuthenticated).toBe(true);
    expect(state.rememberMe).toBe(false); // Default is false
  });

  it('should set authentication with remember me', () => {
    const { setAuth } = useAuthStore.getState();
    const token = 'test-token-123';

    setAuth(mockAdmin, token, true);

    const state = useAuthStore.getState();
    expect(state.admin).toEqual(mockAdmin);
    expect(state.token).toBe(token);
    expect(state.isAuthenticated).toBe(true);
    expect(state.rememberMe).toBe(true);
  });

  it('should clear authentication', () => {
    const { setAuth, clearAuth } = useAuthStore.getState();
    
    // First set auth
    setAuth(mockAdmin, 'test-token', true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    // Then clear
    clearAuth();

    const state = useAuthStore.getState();
    expect(state.admin).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.rememberMe).toBe(false);
  });

  it('should update admin', () => {
    const { setAuth, updateAdmin } = useAuthStore.getState();
    
    setAuth(mockAdmin, 'test-token');

    const updatedAdmin = { ...mockAdmin, name: 'Updated Name' };
    updateAdmin(updatedAdmin);

    const state = useAuthStore.getState();
    expect(state.admin?.name).toBe('Updated Name');
    expect(state.token).toBe('test-token'); // Token should remain
  });
});
