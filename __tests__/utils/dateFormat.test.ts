/**
 * Tests for date formatting utilities
 */

import { describe, it, expect } from 'vitest';
import { 
  formatDateTime, 
  formatDate, 
  formatTime, 
  getTimeDifference, 
  getTodayString,
  toDateString 
} from '@/utils/dateFormat';

describe('Date Formatting Utilities', () => {
  describe('formatDateTime', () => {
    it('should format ISO datetime to readable format', () => {
      const result = formatDateTime('2025-10-27T14:30:00Z');
      expect(result).toMatch(/Oct 27, 2025/);
    });

    it('should handle invalid date strings', () => {
      expect(formatDateTime('invalid')).toBe('Invalid date');
      expect(formatDateTime('')).toBe('Invalid date');
    });
  });

  describe('formatDate', () => {
    it('should format ISO date to date only', () => {
      const result = formatDate('2025-10-27T14:30:00Z');
      expect(result).toBe('Oct 27, 2025');
    });

    it('should handle invalid date strings', () => {
      expect(formatDate('invalid')).toBe('Invalid date');
    });
  });

  describe('formatTime', () => {
    it('should format ISO datetime to time only', () => {
      const result = formatTime('2025-10-27T14:30:00Z');
      expect(result).toMatch(/\d{2}:\d{2} (AM|PM)/);
    });

    it('should handle invalid time strings', () => {
      expect(formatTime('invalid')).toBe('Invalid time');
    });
  });

  describe('getTimeDifference', () => {
    it('should calculate time difference between two dates', () => {
      const start = '2025-10-27T10:00:00Z';
      const end = '2025-10-27T13:00:00Z';
      const result = getTimeDifference(start, end);
      expect(result).toContain('hour');
    });

    it('should handle invalid date strings', () => {
      expect(getTimeDifference('invalid', 'invalid')).toBe('Invalid duration');
    });
  });

  describe('getTodayString', () => {
    it('should return today date in YYYY-MM-DD format', () => {
      const result = getTodayString();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('toDateString', () => {
    it('should convert Date to YYYY-MM-DD format', () => {
      const date = new Date('2025-10-27T14:30:00Z');
      const result = toDateString(date);
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
