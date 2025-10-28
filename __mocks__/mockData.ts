/**
 * Mock data for testing
 */

import type {
  Admin,
  Student,
  LockerLog,
  LockerLogWithDetails,
  ScanResult,
  LoginResponse,
  Locker,
} from '@/types/backend';

export const mockAdmin: Admin = {
  id: 1,
  name: 'Test Admin',
  email: 'admin@test.com',
  created_at: '2025-10-27T10:00:00Z',
  updated_at: '2025-10-27T10:00:00Z',
};

export const mockStudent: Student = {
  id: 1,
  full_name: 'John Doe',
  id_number: '12-3456-78',
  created_at: '2025-10-27T10:00:00Z',
  updated_at: '2025-10-27T10:00:00Z',
};

export const mockStudent2: Student = {
  id: 2,
  full_name: 'Jane Smith',
  id_number: '98-7654-32',
  created_at: '2025-10-27T11:00:00Z',
  updated_at: '2025-10-27T11:00:00Z',
};

export const mockLocker: Locker = {
  id: 1,
  locker_number: 'A-101',
  created_at: '2025-10-27T09:00:00Z',
};

export const mockLocker2: Locker = {
  id: 2,
  locker_number: 'B-202',
  created_at: '2025-10-27T09:30:00Z',
};

export const mockLockerNoNumber: Locker = {
  id: 3,
  locker_number: null,
  created_at: '2025-10-26T10:00:00Z',
};

export const mockLockerLog: LockerLog = {
  id: 1,
  student_id: 1,
  locker_id: 1,
  login_time: '2025-10-27T12:00:00Z',
  logout_time: null,
  status: 'active',
  created_at: '2025-10-27T12:00:00Z',
  updated_at: '2025-10-27T12:00:00Z',
};

export const mockCompletedLog: LockerLog = {
  id: 2,
  student_id: 1,
  locker_id: 1,
  login_time: '2025-10-27T10:00:00Z',
  logout_time: '2025-10-27T13:00:00Z',
  status: 'completed',
  created_at: '2025-10-27T10:00:00Z',
  updated_at: '2025-10-27T13:00:00Z',
};

export const mockLogWithDetails: LockerLogWithDetails = {
  id: 1,
  student_name: 'John Doe',
  student_id_number: '12-3456-78',
  locker_number: 'A-101',
  login_time: '2025-10-27T12:00:00Z',
  logout_time: null,
  status: 'active',
};

export const mockCompletedLogWithDetails: LockerLogWithDetails = {
  id: 2,
  student_name: 'John Doe',
  student_id_number: '12-3456-78',
  locker_number: 'B-202',
  login_time: '2025-10-27T10:00:00Z',
  logout_time: '2025-10-27T13:00:00Z',
  status: 'completed',
};

export const mockLoginResponse: LoginResponse = {
  admin: mockAdmin,
  token: 'mock-jwt-token-12345',
};

export const mockScanResultRegister: ScanResult = {
  action: 'register',
  message: 'Student not found. Please register.',
};

export const mockScanResultDeposit: ScanResult = {
  action: 'deposit',
  student: mockStudent,
  message: 'Please scan locker RFID to deposit bag.',
};

export const mockScanResultRetrieve: ScanResult = {
  action: 'retrieve',
  student: mockStudent,
  log: mockCompletedLog,
  message: 'Bag retrieved successfully.',
};

export const mockScanResultDepositComplete: ScanResult = {
  action: 'deposit',
  student: mockStudent,
  log: mockLockerLog,
  message: 'Bag deposited successfully.',
};
