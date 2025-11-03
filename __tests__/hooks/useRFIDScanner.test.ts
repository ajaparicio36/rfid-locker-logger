/**
 * Tests for useRFIDScanner hook
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRFIDScanner } from '@/hooks/useRFIDScanner';

describe('useRFIDScanner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should scan RFID on Enter key', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan }));

    // Simulate RFID scanner typing
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'R' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'F' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'I' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'D' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '1' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '2' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '3' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).toHaveBeenCalledWith('RFID123');
  });

  it('should auto-process after timeout', () => {
    const onScan = vi.fn();
    const scanTimeout = 300;
    renderHook(() => useRFIDScanner({ onScan, scanTimeout }));

    // Simulate partial scan with at least 5 characters
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'R' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'F' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'I' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'D' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '1' }));
    });

    expect(onScan).not.toHaveBeenCalled();

    // Fast-forward past timeout
    act(() => {
      vi.advanceTimersByTime(scanTimeout + 100);
    });

    expect(onScan).toHaveBeenCalledWith('RFID1');
  });

  it('should ignore input when typing in form fields', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan }));

    const input = document.createElement('input');
    document.body.appendChild(input);

    // Simulate typing in input field
    act(() => {
      const event = new KeyboardEvent('keypress', { key: 'T', bubbles: true });
      Object.defineProperty(event, 'target', { value: input, enumerable: true });
      window.dispatchEvent(event);
    });

    act(() => {
      const event = new KeyboardEvent('keypress', { key: 'Enter', bubbles: true });
      Object.defineProperty(event, 'target', { value: input, enumerable: true });
      window.dispatchEvent(event);
    });

    expect(onScan).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });

  it('should support manual scan', () => {
    const onScan = vi.fn();
    const { result } = renderHook(() => useRFIDScanner({ onScan }));

    act(() => {
      result.current.manualScan('MANUAL_RFID_123');
    });

    expect(onScan).toHaveBeenCalledWith('MANUAL_RFID_123');
  });

  it('should not scan when disabled', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan, enabled: false }));

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'R' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).not.toHaveBeenCalled();
  });

  it('should clear buffer after scan', () => {
    const onScan = vi.fn();
    const { result } = renderHook(() => useRFIDScanner({ onScan }));

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'R' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'F' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'I' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'D' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '1' }));
    });

    expect(result.current.buffer).toBe('RFID1');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(result.current.buffer).toBe('');
  });

  it('should reset timeout on each keypress', () => {
    const onScan = vi.fn();
    const scanTimeout = 300;
    renderHook(() => useRFIDScanner({ onScan, scanTimeout }));

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'R' }));
    });

    act(() => {
      vi.advanceTimersByTime(scanTimeout / 2);
    });

    // Another keypress should reset timeout
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'F' }));
    });

    act(() => {
      vi.advanceTimersByTime(scanTimeout / 2);
    });

    // Should not have scanned yet
    expect(onScan).not.toHaveBeenCalled();

    // Add more characters to meet minimum length
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'I' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'D' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: '1' }));
    });

    // Need to wait full timeout since the last keypress resets it
    act(() => {
      vi.advanceTimersByTime(scanTimeout + 50);
    });

    // Now it should scan
    expect(onScan).toHaveBeenCalledWith('RFID1');
  });

  it('should not scan RFID with less than minimum length (default 5)', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan }));

    // Simulate short RFID scan (less than 5 characters)
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'A' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'B' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'C' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).not.toHaveBeenCalled();
  });

  it('should scan RFID with exactly minimum length', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan, minLength: 5 }));

    // Simulate RFID scan with exactly 5 characters
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'A' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'B' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'C' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'D' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'E' }));
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).toHaveBeenCalledWith('ABCDE');
  });

  it('should support custom minimum length', () => {
    const onScan = vi.fn();
    renderHook(() => useRFIDScanner({ onScan, minLength: 10 }));

    // Simulate RFID scan with less than 10 characters
    act(() => {
      'RFID123'.split('').forEach(char => {
        window.dispatchEvent(new KeyboardEvent('keypress', { key: char }));
      });
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).not.toHaveBeenCalled();

    // Now with 10 characters
    act(() => {
      'RFID123456'.split('').forEach(char => {
        window.dispatchEvent(new KeyboardEvent('keypress', { key: char }));
      });
      window.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter' }));
    });

    expect(onScan).toHaveBeenCalledWith('RFID123456');
  });
});
