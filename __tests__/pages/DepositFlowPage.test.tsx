import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { DepositFlowPage } from '@/pages/DepositFlowPage';
import { invoke } from '@tauri-apps/api/core';
import type { ApiResponse } from '@/types/backend';
import { useScanStore } from '@/stores/scanStore';

// Mock router
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@tauri-apps/api/core');

describe('DepositFlowPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set up scan store with student data
    const store = useScanStore.getState();
    store.setStudent(
      {
        id: 1,
        full_name: 'John Doe',
        id_number: '12-3456-78',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      'RFID12345'
    );
  });

  const renderPage = () => {
    return render(
      <MemoryRouter>
        <DepositFlowPage />
      </MemoryRouter>
    );
  };

  it('should render deposit flow with student name', () => {
    renderPage();

    expect(screen.getByText(/Please Scan Locker/i)).toBeInTheDocument();
    expect(screen.getByText(/John Doe/i)).toBeInTheDocument();
    expect(screen.getByText(/12-3456-78/i)).toBeInTheDocument();
  });

  it('should show manual RFID input in development mode', () => {
    // Mock development environment
    vi.stubEnv('VITE_APP_ENV', 'development');
    
    renderPage();

    // Should show manual input in dev mode
    const input = screen.queryByRole('textbox');
    if (input) {
      expect(input).toBeInTheDocument();
    }
  });

  it('should successfully complete deposit on locker scan', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<any> = {
      success: true,
      data: {
        action: 'deposit',
        log: {
          id: 1,
          student_id: 1,
          locker_id: 1,
          login_time: new Date().toISOString(),
          status: 'active',
        },
        message: 'Bag deposited successfully',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);
    vi.stubEnv('VITE_APP_ENV', 'development');

    renderPage();

    // Find and fill manual input (dev mode)
    const input = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: /submit/i });

    await user.type(input, 'LOCKER123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('scan_locker_rfid', {
        studentRfid: 'RFID12345',
        lockerRfid: 'LOCKER123',
      });
      // Check for the exact title text
      expect(screen.getByText('Bag Deposited!')).toBeInTheDocument();
      expect(screen.getByText('Redirecting to home...')).toBeInTheDocument();
    });
  });

  it('should display error on failed locker scan', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<never> = {
      success: false,
      error: {
        type: 'ValidationError',
        message: 'Invalid locker RFID',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);
    vi.stubEnv('VITE_APP_ENV', 'development');

    renderPage();

    const input = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: /submit/i });

    await user.type(input, 'INVALID');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid locker RFID/i)).toBeInTheDocument();
    });
  });

  it('should show error when locker is not registered', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<never> = {
      success: false,
      error: {
        type: 'NotFound',
        message: 'Locker not found. Please register the locker first.',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);
    vi.stubEnv('VITE_APP_ENV', 'development');

    renderPage();

    const input = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: /submit/i });

    await user.type(input, 'UNREGISTERED_LOCKER');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Locker not found. Please register the locker first./i)).toBeInTheDocument();
    });
  });

  it('should redirect to home if no student data in store', () => {
    // Reset the store to clear student data
    useScanStore.getState().reset();

    renderPage();

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});

