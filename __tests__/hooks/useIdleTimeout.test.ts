/**
 * Tests for useIdleTimeout hook
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';

describe('useIdleTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should call onIdle after timeout', () => {
    const onIdle = vi.fn();
    const timeout = 5000;

    renderHook(() => useIdleTimeout(onIdle, timeout));

    expect(onIdle).not.toHaveBeenCalled();

    // Fast-forward time
    act(() => {
      vi.advanceTimersByTime(timeout);
    });

    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it('should reset timer on user activity', () => {
    const onIdle = vi.fn();
    const timeout = 5000;

    renderHook(() => useIdleTimeout(onIdle, timeout));

    // Fast-forward halfway
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    // Simulate user activity
    act(() => {
      window.dispatchEvent(new Event('mousedown'));
    });

    // Fast-forward another half (should not trigger yet)
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    expect(onIdle).not.toHaveBeenCalled();

    // Fast-forward the rest
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it('should cleanup timers on unmount', () => {
    const onIdle = vi.fn();
    const { unmount } = renderHook(() => useIdleTimeout(onIdle, 5000));

    unmount();

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(onIdle).not.toHaveBeenCalled();
  });

  it('should allow manual timer reset', () => {
    const onIdle = vi.fn();
    const timeout = 5000;

    const { result } = renderHook(() => useIdleTimeout(onIdle, timeout));

    // Fast-forward halfway
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    // Manual reset
    act(() => {
      result.current.resetTimer();
    });

    // Fast-forward another half (should not trigger)
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    expect(onIdle).not.toHaveBeenCalled();

    // Fast-forward the rest
    act(() => {
      vi.advanceTimersByTime(timeout / 2);
    });

    expect(onIdle).toHaveBeenCalledTimes(1);
  });
});
