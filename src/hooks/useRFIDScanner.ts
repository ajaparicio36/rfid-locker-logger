/**
 * useRFIDScanner Hook
 * 
 * Handles RFID input from USB HID device (acts as keyboard)
 * Shows manual input in development mode
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { config } from '@/config/env';

interface RFIDScannerOptions {
  onScan: (rfid: string) => void;
  enabled?: boolean;
  scanTimeout?: number; // Time to wait for complete scan (ms)
}

export function useRFIDScanner({ onScan, enabled = true, scanTimeout = 300 }: RFIDScannerOptions) {
  const [buffer, setBuffer] = useState('');
  const bufferRef = useRef('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const processScan = useCallback((rfid: string) => {
    if (rfid.trim().length > 0) {
      onScan(rfid.trim());
    }
    bufferRef.current = '';
    setBuffer('');
  }, [onScan]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyPress = (event: KeyboardEvent) => {
      // Ignore input if user is typing in an input field
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Enter key signals end of scan
      if (event.key === 'Enter') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        processScan(bufferRef.current);
        return;
      }

      // Ignore special keys
      if (event.key.length > 1) {
        return;
      }

      // Add character to buffer
      bufferRef.current += event.key;
      setBuffer(bufferRef.current);

      // Reset timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Auto-process after timeout
      timeoutRef.current = setTimeout(() => {
        processScan(bufferRef.current);
      }, scanTimeout);
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [enabled, processScan, scanTimeout]);

  const manualScan = useCallback((rfid: string) => {
    processScan(rfid);
  }, [processScan]);

  return {
    buffer,
    manualScan,
    isDevelopment: config.isDevelopment,
  };
}
