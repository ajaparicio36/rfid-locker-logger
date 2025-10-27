/**
 * Tests for Scan Store
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useScanStore } from '@/stores/scanStore';
import { mockStudent, mockScanResultDeposit } from '@test/mockData';

describe('Scan Store', () => {
  beforeEach(() => {
    useScanStore.getState().reset();
  });

  it('should have initial state', () => {
    const state = useScanStore.getState();
    expect(state.stage).toBe('idle');
    expect(state.currentStudent).toBeNull();
    expect(state.currentStudentRfid).toBeNull();
    expect(state.scanResult).toBeNull();
    expect(state.error).toBeNull();
  });

  it('should set stage', () => {
    const { setStage } = useScanStore.getState();
    
    setStage('waiting_for_student');
    expect(useScanStore.getState().stage).toBe('waiting_for_student');

    setStage('processing');
    expect(useScanStore.getState().stage).toBe('processing');
  });

  it('should set student', () => {
    const { setStudent } = useScanStore.getState();
    const rfid = 'RFID123';

    setStudent(mockStudent, rfid);

    const state = useScanStore.getState();
    expect(state.currentStudent).toEqual(mockStudent);
    expect(state.currentStudentRfid).toBe(rfid);
  });

  it('should set scan result', () => {
    const { setScanResult } = useScanStore.getState();

    setScanResult(mockScanResultDeposit);

    const state = useScanStore.getState();
    expect(state.scanResult).toEqual(mockScanResultDeposit);
  });

  it('should set error', () => {
    const { setError } = useScanStore.getState();
    const errorMessage = 'Scan failed';

    setError(errorMessage);

    const state = useScanStore.getState();
    expect(state.error).toBe(errorMessage);
    expect(state.stage).toBe('error');
  });

  it('should reset to initial state', () => {
    const { setStage, setStudent, setError, reset } = useScanStore.getState();

    // Modify state
    setStage('processing');
    setStudent(mockStudent, 'RFID123');
    setError('Test error');

    // Reset
    reset();

    const state = useScanStore.getState();
    expect(state.stage).toBe('idle');
    expect(state.currentStudent).toBeNull();
    expect(state.currentStudentRfid).toBeNull();
    expect(state.error).toBeNull();
  });
});
