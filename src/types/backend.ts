/**
 * TypeScript Type Definitions for RFID Locker Logger Backend API
 * 
 * Import these types in your frontend application to ensure type safety
 * when calling Tauri commands.
 * 
 * Usage:
 * ```typescript
 * import { invoke } from '@tauri-apps/api/core';
 * import type { ApiResponse, LoginRequest, LoginResponse } from './types/backend';
 * 
 * const response = await invoke<ApiResponse<LoginResponse>>('login_admin', {
 *   request: { email, password, remember_me }
 * });
 * ```
 */

// ============================================================================
// Core Response Types
// ============================================================================

export interface AppError {
  type: 'DatabaseError' | 'NotFound' | 'ValidationError' | 'Unauthorized' | 'InternalError' | 'Conflict';
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: AppError;
  message?: string;
}

// ============================================================================
// Models (Database Entities)
// ============================================================================

export interface Admin {
  id: number;
  name: string;
  email: string;
  // password_hash is never returned in responses
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

export interface Student {
  id: number;
  // rfid_hash is never returned in responses
  full_name: string;
  id_number: string;
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

export interface Locker {
  id: number;
  // rfid_hash is never returned in responses
  created_at: string; // ISO datetime string
  locker_number: string | null; // Nullable locker number
}

export interface LockerLog {
  id: number;
  student_id: number;
  locker_id: number;
  login_time: string; // ISO datetime string
  logout_time: string | null; // ISO datetime string or null
  status: 'active' | 'completed';
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

export interface LockerLogWithDetails {
  id: number;
  student_name: string;
  student_id_number: string;
  locker_number: string | null; // Nullable locker number
  login_time: string; // ISO datetime string
  logout_time: string | null; // ISO datetime string or null
  status: 'active' | 'completed';
}

// ============================================================================
// Request DTOs
// ============================================================================

export interface AdminSetupRequest {
  name: string;
  email: string;
  password: string; // Min 8 characters
}

export interface LoginRequest {
  email: string;
  password: string;
  remember_me: boolean;
}

export interface StudentRegistrationRequest {
  rfid: string; // Raw RFID (will be hashed by backend)
  full_name: string;
  id_number: string;
}

export interface LogFilterRequest {
  start_date?: string; // ISO date "YYYY-MM-DD"
  end_date?: string; // ISO date "YYYY-MM-DD"
  status?: 'active' | 'completed'; // Optional filter
}

export interface CreateLockerRequest {
  rfid: string; // Raw RFID (will be hashed by backend)
  locker_number: string; // Unique locker identifier
}

export interface UpdateLockerRequest {
  locker_id: number;
  locker_number: string; // New locker number
}

// ============================================================================
// Response DTOs
// ============================================================================

export interface LoginResponse {
  admin: Admin;
  token: string; // JWT token
}

export interface ScanResult {
  action: 'register' | 'deposit' | 'retrieve';
  student?: Student;
  log?: LockerLog;
  message: string;
}

// ============================================================================
// Tauri Command Function Types
// ============================================================================

/**
 * Authentication Commands
 */
export namespace AuthCommands {
  export type CheckAdminExists = () => Promise<ApiResponse<boolean>>;
  export type SetupAdmin = (request: AdminSetupRequest) => Promise<ApiResponse<Admin>>;
  export type LoginAdmin = (request: LoginRequest) => Promise<ApiResponse<LoginResponse>>;
  export type VerifyAdminToken = (token: string) => Promise<ApiResponse<Admin>>;
}

/**
 * Student Commands
 */
export namespace StudentCommands {
  export type CheckStudentByRfid = (rfid: string) => Promise<ApiResponse<Student | null>>;
  export type RegisterStudent = (request: StudentRegistrationRequest) => Promise<ApiResponse<Student>>;
  export type GetAllStudents = () => Promise<ApiResponse<Student[]>>;
  export type GetStudentById = (student_id: number) => Promise<ApiResponse<Student>>;
}

/**
 * Scan Commands
 */
export namespace ScanCommands {
  export type ScanStudentRfid = (rfid: string) => Promise<ApiResponse<ScanResult>>;
  export type ScanLockerRfid = (student_rfid: string, locker_rfid: string) => Promise<ApiResponse<ScanResult>>;
  export type GetFilteredLogs = (filter: LogFilterRequest) => Promise<ApiResponse<LockerLogWithDetails[]>>;
  export type GetRecentLogs = (limit: number) => Promise<ApiResponse<LockerLogWithDetails[]>>;
  export type GetStudentLogs = (student_id: number) => Promise<ApiResponse<LockerLog[]>>;
}

/**
 * Locker Commands
 */
export namespace LockerCommands {
  export type GetAllLockers = () => Promise<ApiResponse<Locker[]>>;
  export type CreateLocker = (request: CreateLockerRequest) => Promise<ApiResponse<Locker>>;
  export type CheckLockerByRfid = (rfid: string) => Promise<ApiResponse<Locker | null>>;
  export type UpdateLocker = (request: UpdateLockerRequest) => Promise<ApiResponse<Locker>>;
}

// ============================================================================
// Helper Type for Type-Safe Invoke
// ============================================================================

/**
 * Type-safe wrapper for Tauri invoke commands
 * 
 * Usage:
 * ```typescript
 * const checkAdmin: AuthCommands.CheckAdminExists = () => 
 *   invoke('check_admin_exists');
 * 
 * const result = await checkAdmin();
 * if (result.success) {
 *   console.log(result.data); // boolean
 * }
 * ```
 */
export interface TauriCommands {
  // Auth
  check_admin_exists: AuthCommands.CheckAdminExists;
  setup_admin: AuthCommands.SetupAdmin;
  login_admin: AuthCommands.LoginAdmin;
  verify_admin_token: AuthCommands.VerifyAdminToken;
  
  // Student
  check_student_by_rfid: StudentCommands.CheckStudentByRfid;
  register_student: StudentCommands.RegisterStudent;
  get_all_students: StudentCommands.GetAllStudents;
  get_student_by_id: StudentCommands.GetStudentById;
  
  // Locker
  get_all_lockers: LockerCommands.GetAllLockers;
  create_locker: LockerCommands.CreateLocker;
  check_locker_by_rfid: LockerCommands.CheckLockerByRfid;
  update_locker: LockerCommands.UpdateLocker;
  
  // Scan
  scan_student_rfid: ScanCommands.ScanStudentRfid;
  scan_locker_rfid: ScanCommands.ScanLockerRfid;
  get_filtered_logs: ScanCommands.GetFilteredLogs;
  get_recent_logs: ScanCommands.GetRecentLogs;
  get_student_logs: ScanCommands.GetStudentLogs;
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Extract the success data type from an ApiResponse
 */
export type UnwrapApiResponse<T> = T extends ApiResponse<infer U> ? U : never;

/**
 * Check if a response is successful and has data
 */
export function isSuccessResponse<T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: true; data: T } {
  return response.success === true && response.data !== undefined;
}

/**
 * Check if a response is an error
 */
export function isErrorResponse<T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: false; error: AppError } {
  return response.success === false && response.error !== undefined;
}

// ============================================================================
// Example Usage
// ============================================================================

/**
 * Example: Admin Login
 * 
 * ```typescript
 * import { invoke } from '@tauri-apps/api/core';
 * import type { ApiResponse, LoginRequest, LoginResponse } from './types/backend';
 * 
 * async function handleLogin(email: string, password: string, rememberMe: boolean) {
 *   const response = await invoke<ApiResponse<LoginResponse>>('login_admin', {
 *     request: { email, password, remember_me: rememberMe }
 *   });
 * 
 *   if (isSuccessResponse(response)) {
 *     localStorage.setItem('authToken', response.data.token);
 *     return response.data.admin;
 *   } else {
 *     throw new Error(response.error?.message || 'Login failed');
 *   }
 * }
 * ```
 * 
 * Example: Student Scan
 * 
 * ```typescript
 * async function handleStudentScan(rfid: string) {
 *   const response = await invoke<ApiResponse<ScanResult>>('scan_student_rfid', { rfid });
 * 
 *   if (!isSuccessResponse(response)) {
 *     alert(response.error?.message);
 *     return;
 *   }
 * 
 *   const { action, student, message } = response.data;
 * 
 *   switch (action) {
 *     case 'register':
 *       // Show registration form
 *       await showRegistrationForm(rfid);
 *       break;
 * 
 *     case 'deposit':
 *       // Wait for locker scan
 *       const lockerRfid = await waitForLockerScan();
 *       await handleLockerScan(rfid, lockerRfid);
 *       break;
 * 
 *     case 'retrieve':
 *       // Show success message
 *       showNotification('Bag Retrieved', 'success');
 *       setTimeout(() => navigate('/'), 3000);
 *       break;
 *   }
 * }
 * ```
 * 
 * Example: Get Filtered Logs
 * 
 * ```typescript
 * async function fetchLogs(startDate: string, endDate: string, status?: 'active' | 'completed') {
 *   const response = await invoke<ApiResponse<LockerLogWithDetails[]>>('get_filtered_logs', {
 *     filter: {
 *       start_date: startDate,
 *       end_date: endDate,
 *       status
 *     }
 *   });
 * 
 *   if (isSuccessResponse(response)) {
 *     return response.data;
 *   } else {
 *     throw new Error(response.error?.message || 'Failed to fetch logs');
 *   }
 * }
 * ```
 */
