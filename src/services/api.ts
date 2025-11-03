/**
 * Tauri IPC Service Layer
 * 
 * This service provides a clean abstraction over Tauri's invoke API
 * and includes proper TypeScript typing from backend.ts
 */

import { invoke } from '@tauri-apps/api/core';
import type {
  ApiResponse,
  AdminSetupRequest,
  LoginRequest,
  LoginResponse,
  Admin,
  Student,
  StudentRegistrationRequest,
  ScanResult,
  LockerLogWithDetails,
  LogFilterRequest,
  LockerLog,
  Locker,
  CreateLockerRequest,
  UpdateLockerRequest,
} from '@/types/backend';

/**
 * Authentication API
 */
export const authApi = {
  /**
   * Check if admin account exists
   */
  checkAdminExists: async (): Promise<ApiResponse<boolean>> => {
    return invoke<ApiResponse<boolean>>('check_admin_exists');
  },

  /**
   * Setup initial admin account
   */
  setupAdmin: async (request: AdminSetupRequest): Promise<ApiResponse<Admin>> => {
    return invoke<ApiResponse<Admin>>('setup_admin', { request });
  },

  /**
   * Login admin and get JWT token
   */
  loginAdmin: async (request: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    return invoke<ApiResponse<LoginResponse>>('login_admin', { request });
  },

  /**
   * Verify JWT token
   */
  verifyToken: async (token: string): Promise<ApiResponse<Admin>> => {
    return invoke<ApiResponse<Admin>>('verify_admin_token', { token });
  },

  /**
   * Verify admin password (for quick access)
   */
  verifyAdminPassword: async (password: string): Promise<ApiResponse<boolean>> => {
    return invoke<ApiResponse<boolean>>('verify_admin_password', { password });
  },
};

/**
 * Student API
 */
export const studentApi = {
  /**
   * Check if student exists by RFID
   */
  checkByRfid: async (rfid: string): Promise<ApiResponse<Student | null>> => {
    return invoke<ApiResponse<Student | null>>('check_student_by_rfid', { rfid });
  },

  /**
   * Register new student
   */
  register: async (request: StudentRegistrationRequest): Promise<ApiResponse<Student>> => {
    return invoke<ApiResponse<Student>>('register_student', { request });
  },

  /**
   * Get all students
   */
  getAll: async (): Promise<ApiResponse<Student[]>> => {
    return invoke<ApiResponse<Student[]>>('get_all_students');
  },

  /**
   * Get student by ID
   */
  getById: async (studentId: number): Promise<ApiResponse<Student>> => {
    return invoke<ApiResponse<Student>>('get_student_by_id', { studentId });
  },

  /**
   * Delete student by ID
   */
  delete: async (studentId: number): Promise<ApiResponse<void>> => {
    return invoke<ApiResponse<void>>('delete_student', { studentId });
  },
};

/**
 * Scan/Workflow API
 */
export const scanApi = {
  /**
   * Scan student RFID (determines action: register/deposit/retrieve)
   */
  scanStudent: async (rfid: string): Promise<ApiResponse<ScanResult>> => {
    return invoke<ApiResponse<ScanResult>>('scan_student_rfid', { rfid });
  },

  /**
   * Scan locker RFID (completes deposit)
   */
  scanLocker: async (studentRfid: string, lockerRfid: string): Promise<ApiResponse<ScanResult>> => {
    return invoke<ApiResponse<ScanResult>>('scan_locker_rfid', { 
      studentRfid, 
      lockerRfid 
    });
  },
};

/**
 * Logs/Reporting API
 */
export const logsApi = {
  /**
   * Get filtered logs with date range and status
   */
  getFiltered: async (filter: LogFilterRequest): Promise<ApiResponse<LockerLogWithDetails[]>> => {
    return invoke<ApiResponse<LockerLogWithDetails[]>>('get_filtered_logs', { filter });
  },

  /**
   * Get recent N logs
   */
  getRecent: async (limit: number): Promise<ApiResponse<LockerLogWithDetails[]>> => {
    return invoke<ApiResponse<LockerLogWithDetails[]>>('get_recent_logs', { limit });
  },

  /**
   * Get all logs for a specific student
   */
  getByStudent: async (studentId: number): Promise<ApiResponse<LockerLog[]>> => {
    return invoke<ApiResponse<LockerLog[]>>('get_student_logs', { studentId });
  },
};

/**
 * Locker API
 */
export const lockerApi = {
  /**
   * Get all lockers
   */
  getAll: async (): Promise<ApiResponse<Locker[]>> => {
    return invoke<ApiResponse<Locker[]>>('get_all_lockers');
  },

  /**
   * Create a new locker
   */
  create: async (request: CreateLockerRequest): Promise<ApiResponse<Locker>> => {
    return invoke<ApiResponse<Locker>>('create_locker', { request });
  },

  /**
   * Check if locker exists by RFID
   */
  checkByRfid: async (rfid: string): Promise<ApiResponse<Locker | null>> => {
    return invoke<ApiResponse<Locker | null>>('check_locker_by_rfid', { rfid });
  },

  /**
   * Update locker number
   */
  update: async (request: UpdateLockerRequest): Promise<ApiResponse<Locker>> => {
    return invoke<ApiResponse<Locker>>('update_locker', { request });
  },

  /**
   * Delete locker by ID
   */
  delete: async (lockerId: number): Promise<ApiResponse<void>> => {
    return invoke<ApiResponse<void>>('delete_locker', { lockerId });
  },
};
