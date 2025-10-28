/**
 * Tests for CSV export utilities
 */

import { describe, it, expect } from 'vitest';
import { logsToCSV, generateCSVFilename } from '@/utils/csvExport';
import { mockLogWithDetails, mockCompletedLogWithDetails } from '@test/mockData';

describe('CSV Export Utilities', () => {
  describe('logsToCSV', () => {
    it('should convert logs to CSV format', () => {
      const logs = [mockLogWithDetails, mockCompletedLogWithDetails];
      const result = logsToCSV(logs);

      expect(result.headers).toEqual([
        'ID',
        'Student Name',
        'Student ID Number',
        'Locker Number',
        'Login Time',
        'Logout Time',
        'Status',
      ]);

      expect(result.data).toHaveLength(2);
      expect(result.data[0]).toEqual([
        mockLogWithDetails.id,
        mockLogWithDetails.student_name,
        mockLogWithDetails.student_id_number,
        mockLogWithDetails.locker_number,
        mockLogWithDetails.login_time,
        'N/A', // null logout_time
        mockLogWithDetails.status,
      ]);

      expect(result.data[1]).toEqual([
        mockCompletedLogWithDetails.id,
        mockCompletedLogWithDetails.student_name,
        mockCompletedLogWithDetails.student_id_number,
        mockCompletedLogWithDetails.locker_number,
        mockCompletedLogWithDetails.login_time,
        mockCompletedLogWithDetails.logout_time,
        mockCompletedLogWithDetails.status,
      ]);
    });

    it('should handle empty logs array', () => {
      const result = logsToCSV([]);
      expect(result.headers).toHaveLength(7);
      expect(result.data).toHaveLength(0);
    });
  });

  describe('generateCSVFilename', () => {
    it('should generate filename with date', () => {
      const result = generateCSVFilename();
      expect(result).toMatch(/^locker_logs_\d{4}-\d{2}-\d{2}\.csv$/);
    });

    it('should use custom prefix', () => {
      const result = generateCSVFilename('custom_export');
      expect(result).toMatch(/^custom_export_\d{4}-\d{2}-\d{2}\.csv$/);
    });
  });
});
