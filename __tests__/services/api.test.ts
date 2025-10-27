/**
 * Tests for API service layer
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { invoke } from '@tauri-apps/api/core';
import { authApi, studentApi, scanApi, logsApi } from '@/services/api';
import {
  mockAdmin,
  mockStudent,
  mockLoginResponse,
  mockScanResultDeposit,
  mockLogWithDetails,
} from '@test/mockData';
import type { ApiResponse } from '@/types/backend';

vi.mock('@tauri-apps/api/core');

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('authApi', () => {
    it('should check if admin exists', async () => {
      const mockResponse: ApiResponse<boolean> = { success: true, data: true };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await authApi.checkAdminExists();

      expect(invoke).toHaveBeenCalledWith('check_admin_exists');
      expect(result).toEqual(mockResponse);
    });

    it('should setup admin', async () => {
      const request = { name: 'Admin', email: 'admin@test.com', password: 'password123' };
      const mockResponse: ApiResponse<typeof mockAdmin> = { success: true, data: mockAdmin };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await authApi.setupAdmin(request);

      expect(invoke).toHaveBeenCalledWith('setup_admin', { request });
      expect(result).toEqual(mockResponse);
    });

    it('should login admin', async () => {
      const request = { email: 'admin@test.com', password: 'password123', remember_me: true };
      const mockResponse: ApiResponse<typeof mockLoginResponse> = { 
        success: true, 
        data: mockLoginResponse 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await authApi.loginAdmin(request);

      expect(invoke).toHaveBeenCalledWith('login_admin', { request });
      expect(result).toEqual(mockResponse);
    });

    it('should verify token', async () => {
      const token = 'test-token';
      const mockResponse: ApiResponse<typeof mockAdmin> = { success: true, data: mockAdmin };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await authApi.verifyToken(token);

      expect(invoke).toHaveBeenCalledWith('verify_admin_token', { token });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('studentApi', () => {
    it('should check student by RFID', async () => {
      const rfid = 'RFID123';
      const mockResponse: ApiResponse<typeof mockStudent | null> = { 
        success: true, 
        data: mockStudent 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await studentApi.checkByRfid(rfid);

      expect(invoke).toHaveBeenCalledWith('check_student_by_rfid', { rfid });
      expect(result).toEqual(mockResponse);
    });

    it('should register student', async () => {
      const request = { rfid: 'RFID123', full_name: 'John Doe', id_number: '12-3456-78' };
      const mockResponse: ApiResponse<typeof mockStudent> = { success: true, data: mockStudent };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await studentApi.register(request);

      expect(invoke).toHaveBeenCalledWith('register_student', { request });
      expect(result).toEqual(mockResponse);
    });

    it('should get all students', async () => {
      const mockResponse: ApiResponse<typeof mockStudent[]> = { 
        success: true, 
        data: [mockStudent] 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await studentApi.getAll();

      expect(invoke).toHaveBeenCalledWith('get_all_students');
      expect(result).toEqual(mockResponse);
    });

    it('should get student by ID', async () => {
      const studentId = 1;
      const mockResponse: ApiResponse<typeof mockStudent> = { success: true, data: mockStudent };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await studentApi.getById(studentId);

      expect(invoke).toHaveBeenCalledWith('get_student_by_id', { student_id: studentId });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('scanApi', () => {
    it('should scan student RFID', async () => {
      const rfid = 'RFID123';
      const mockResponse: ApiResponse<typeof mockScanResultDeposit> = { 
        success: true, 
        data: mockScanResultDeposit 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await scanApi.scanStudent(rfid);

      expect(invoke).toHaveBeenCalledWith('scan_student_rfid', { rfid });
      expect(result).toEqual(mockResponse);
    });

    it('should scan locker RFID', async () => {
      const studentRfid = 'STUDENT123';
      const lockerRfid = 'LOCKER456';
      const mockResponse: ApiResponse<typeof mockScanResultDeposit> = { 
        success: true, 
        data: mockScanResultDeposit 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await scanApi.scanLocker(studentRfid, lockerRfid);

      expect(invoke).toHaveBeenCalledWith('scan_locker_rfid', { 
        student_rfid: studentRfid, 
        locker_rfid: lockerRfid 
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('logsApi', () => {
    it('should get filtered logs', async () => {
      const filter = { start_date: '2025-10-01', end_date: '2025-10-31', status: 'active' as const };
      const mockResponse: ApiResponse<typeof mockLogWithDetails[]> = { 
        success: true, 
        data: [mockLogWithDetails] 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await logsApi.getFiltered(filter);

      expect(invoke).toHaveBeenCalledWith('get_filtered_logs', { filter });
      expect(result).toEqual(mockResponse);
    });

    it('should get recent logs', async () => {
      const limit = 50;
      const mockResponse: ApiResponse<typeof mockLogWithDetails[]> = { 
        success: true, 
        data: [mockLogWithDetails] 
      };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await logsApi.getRecent(limit);

      expect(invoke).toHaveBeenCalledWith('get_recent_logs', { limit });
      expect(result).toEqual(mockResponse);
    });

    it('should get logs by student', async () => {
      const studentId = 1;
      const mockResponse: ApiResponse<any[]> = { success: true, data: [] };
      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await logsApi.getByStudent(studentId);

      expect(invoke).toHaveBeenCalledWith('get_student_logs', { student_id: studentId });
      expect(result).toEqual(mockResponse);
    });
  });
});
