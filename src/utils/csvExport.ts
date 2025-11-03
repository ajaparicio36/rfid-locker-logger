/**
 * CSV Export utility
 */

import type { LockerLogWithDetails, Student } from '@/types/backend';

export interface CSVExportData {
  headers: string[];
  data: (string | number | null)[][];
}

/**
 * Convert locker logs to CSV format
 */
export function logsToCSV(logs: LockerLogWithDetails[]): CSVExportData {
  const headers = [
    'ID',
    'Student Name',
    'Student ID Number',
    'Locker Number',
    'Login Time',
    'Logout Time',
    'Status',
  ];

  const data = logs.map((log) => [
    log.id,
    log.student_name,
    log.student_id_number,
    log.locker_number || 'N/A',
    log.login_time,
    log.logout_time || 'N/A',
    log.status,
  ]);

  return { headers, data };
}

/**
 * Convert students to CSV format
 */
export function studentsToCSV(students: Student[]): CSVExportData {
  const headers = [
    'ID',
    'Full Name',
    'Student ID Number',
    'Registered At',
  ];

  const data = students.map((student) => [
    student.id,
    student.full_name,
    student.id_number,
    student.created_at,
  ]);

  return { headers, data };
}

/**
 * Generate CSV filename with timestamp
 */
export function generateCSVFilename(prefix: string = 'locker_logs'): string {
  const timestamp = new Date().toISOString().split('T')[0];
  return `${prefix}_${timestamp}.csv`;
}
