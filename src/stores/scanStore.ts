/**
 * Scan Workflow Store
 * 
 * Manages the scanning workflow state (student/locker scanning)
 */

import { create } from 'zustand';
import type { Student, ScanResult } from '@/types/backend';

type ScanStage = 'idle' | 'waiting_for_student' | 'waiting_for_locker' | 'registering' | 'processing' | 'success' | 'error';

interface ScanState {
  stage: ScanStage;
  currentStudent: Student | null;
  currentStudentRfid: string | null; // Internal only, never exposed to UI
  scanResult: ScanResult | null;
  error: string | null;
  
  // Actions
  setStage: (stage: ScanStage) => void;
  setStudent: (student: Student, rfid: string) => void;
  setStudentRfid: (rfid: string) => void; // Set RFID only (for registration)
  setScanResult: (result: ScanResult) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const initialState = {
  stage: 'idle' as ScanStage,
  currentStudent: null,
  currentStudentRfid: null,
  scanResult: null,
  error: null,
};

export const useScanStore = create<ScanState>((set) => ({
  ...initialState,

  setStage: (stage) => set({ stage }),

  setStudent: (student, rfid) => 
    set({ currentStudent: student, currentStudentRfid: rfid }),

  setStudentRfid: (rfid) =>
    set({ currentStudentRfid: rfid }),

  setScanResult: (result) => 
    set({ scanResult: result }),

  setError: (error) => 
    set({ error, stage: 'error' }),

  reset: () => 
    set(initialState),
}));
