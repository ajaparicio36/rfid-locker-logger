/**
 * Tests for Locker API Service
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { invoke } from '@tauri-apps/api/core';
import { lockerApi } from '@/services/api';
import type { ApiResponse, Locker, CreateLockerRequest } from '@/types/backend';

vi.mock('@tauri-apps/api/core');

describe('Locker API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should fetch all lockers successfully', async () => {
      const mockLockers: Locker[] = [
        {
          id: 1,
          locker_number: 'A-101',
          created_at: '2025-10-27T10:00:00Z',
        },
        {
          id: 2,
          locker_number: 'B-202',
          created_at: '2025-10-27T11:00:00Z',
        },
      ];

      const mockResponse: ApiResponse<Locker[]> = {
        success: true,
        data: mockLockers,
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.getAll();

      expect(invoke).toHaveBeenCalledWith('get_all_lockers');
      expect(result).toEqual(mockResponse);
      expect(result.data).toHaveLength(2);
    });

    it('should handle errors when fetching lockers', async () => {
      const mockResponse: ApiResponse<never> = {
        success: false,
        error: {
          type: 'DatabaseError',
          message: 'Failed to fetch lockers',
        },
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.getAll();

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Failed to fetch lockers');
    });
  });

  describe('create', () => {
    it('should create a new locker successfully', async () => {
      const request: CreateLockerRequest = {
        rfid: 'LOCKER123',
        locker_number: 'C-303',
      };

      const mockLocker: Locker = {
        id: 3,
        locker_number: 'C-303',
        created_at: '2025-10-28T12:00:00Z',
      };

      const mockResponse: ApiResponse<Locker> = {
        success: true,
        data: mockLocker,
        message: 'Locker created successfully',
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.create(request);

      expect(invoke).toHaveBeenCalledWith('create_locker', { request });
      expect(result).toEqual(mockResponse);
      expect(result.data?.locker_number).toBe('C-303');
    });

    it('should handle conflict error when locker number already exists', async () => {
      const request: CreateLockerRequest = {
        rfid: 'LOCKER456',
        locker_number: 'A-101',
      };

      const mockResponse: ApiResponse<never> = {
        success: false,
        error: {
          type: 'Conflict',
          message: 'Locker number already exists',
        },
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.create(request);

      expect(result.success).toBe(false);
      expect(result.error?.type).toBe('Conflict');
      expect(result.error?.message).toBe('Locker number already exists');
    });

    it('should handle conflict error when RFID already exists', async () => {
      const request: CreateLockerRequest = {
        rfid: 'DUPLICATE_RFID',
        locker_number: 'D-404',
      };

      const mockResponse: ApiResponse<never> = {
        success: false,
        error: {
          type: 'Conflict',
          message: 'Locker with this RFID already exists',
        },
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.create(request);

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Locker with this RFID already exists');
    });

    it('should handle validation error when fields are empty', async () => {
      const request: CreateLockerRequest = {
        rfid: '',
        locker_number: '',
      };

      const mockResponse: ApiResponse<never> = {
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Locker RFID cannot be empty',
        },
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.create(request);

      expect(result.success).toBe(false);
      expect(result.error?.type).toBe('ValidationError');
    });
  });

  describe('checkByRfid', () => {
    it('should find locker by RFID successfully', async () => {
      const mockLocker: Locker = {
        id: 1,
        locker_number: 'A-101',
        created_at: '2025-10-27T10:00:00Z',
      };

      const mockResponse: ApiResponse<Locker> = {
        success: true,
        data: mockLocker,
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.checkByRfid('LOCKER123');

      expect(invoke).toHaveBeenCalledWith('check_locker_by_rfid', { rfid: 'LOCKER123' });
      expect(result.data?.id).toBe(1);
      expect(result.data?.locker_number).toBe('A-101');
    });

    it('should return null when locker not found', async () => {
      const mockResponse: ApiResponse<null> = {
        success: true,
        data: null,
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.checkByRfid('NONEXISTENT');

      expect(result.success).toBe(true);
      expect(result.data).toBeNull();
    });

    it('should handle database errors', async () => {
      const mockResponse: ApiResponse<never> = {
        success: false,
        error: {
          type: 'DatabaseError',
          message: 'Database connection failed',
        },
      };

      vi.mocked(invoke).mockResolvedValue(mockResponse);

      const result = await lockerApi.checkByRfid('LOCKER123');

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Database connection failed');
    });
  });
});
