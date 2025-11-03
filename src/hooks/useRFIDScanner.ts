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
  minLength?: number; // Minimum RFID length to accept (default: 5)
}

export function useRFIDScanner({ onScan, enabled = true, scanTimeout = 300, minLength = 5 }: RFIDScannerOptions) {
  const [buffer, setBuffer] = useState('');
  const bufferRef = useRef('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const processScan = useCallback((rfid: string) => {
    const trimmedRfid = rfid.trim();
    if (trimmedRfid.length >= minLength) {
      onScan(trimmedRfid);
    }
    bufferRef.current = '';
    setBuffer('');
  }, [onScan, minLength]);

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
