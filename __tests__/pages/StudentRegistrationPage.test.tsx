import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { StudentRegistrationPage } from '@/pages/StudentRegistrationPage';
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

describe('StudentRegistrationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the store before each test
    useScanStore.getState().reset();
  });

  const renderPageWithRfid = (rfid: string = 'RFID12345') => {
    // Set RFID in store before rendering
    useScanStore.setState({ currentStudentRfid: rfid });
    
    return render(
      <MemoryRouter initialEntries={['/register']}>
        <StudentRegistrationPage />
      </MemoryRouter>
    );
  };

  it('should render registration form when RFID is in store', () => {
    renderPageWithRfid('TESTRFID123');

    expect(screen.getByText(/Register New Student/i)).toBeInTheDocument();
    expect(screen.getByText(/Please complete your registration/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Student ID Number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register Student/i })).toBeInTheDocument();
  });

  it('should show error if no RFID in store', () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <StudentRegistrationPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Session Expired/i)).toBeInTheDocument();
    expect(screen.getByText(/Please scan your student ID card again/i)).toBeInTheDocument();
  });

  it('should not display RFID value anywhere on the page', () => {
    renderPageWithRfid('SECRETRFID123');

    // RFID should not be visible anywhere
    expect(screen.queryByText(/SECRETRFID123/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/RFID:/i)).not.toBeInTheDocument();
  });

  it('should show validation errors for empty fields', async () => {
    const user = userEvent.setup();
    renderPageWithRfid();

    const submitButton = screen.getByRole('button', { name: /Register Student/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
    });
  });

  it('should show validation error for invalid ID number format', async () => {
    const user = userEvent.setup();
    renderPageWithRfid();

    await user.type(screen.getByLabelText(/Full Name/i), 'John Doe');
    await user.type(screen.getByLabelText(/Student ID Number/i), 'invalid-format');

    const submitButton = screen.getByRole('button', { name: /Register Student/i });
    await user.click(submitButton);

    await waitFor(() => {
      // Check for the exact error message (not the description)
      expect(screen.getByText(/Format: NN-NNNN-NN \(e.g., 12-3456-78\)/i)).toBeInTheDocument();
    });
  });

  it('should successfully register student and navigate to deposit', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<any> = {
      success: true,
      data: {
        id: 1,
        rfid_hash: 'hashed',
        full_name: 'John Doe',
        id_number: '12-3456-78',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);

    renderPageWithRfid('RFID12345');

    // Fill in the form
    await user.type(screen.getByLabelText(/Full Name/i), 'John Doe');
    await user.type(screen.getByLabelText(/Student ID Number/i), '12-3456-78');

    const submitButton = screen.getByRole('button', { name: /Register Student/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('register_student', {
        request: {
          rfid: 'RFID12345',
          full_name: 'John Doe',
          id_number: '12-3456-78',
        },
      });
      expect(mockNavigate).toHaveBeenCalledWith('/deposit');
    });
  });

  it('should display error message on failed registration', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<never> = {
      success: false,
      error: {
        type: 'Conflict',
        message: 'Student with this RFID already exists',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);

    renderPageWithRfid();

    // Fill in the form
    await user.type(screen.getByLabelText(/Full Name/i), 'John Doe');
    await user.type(screen.getByLabelText(/Student ID Number/i), '12-3456-78');

    const submitButton = screen.getByRole('button', { name: /Register Student/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Student with this RFID already exists/i)).toBeInTheDocument();
    });
  });

  it('should disable form while submitting', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)));

    renderPageWithRfid();

    // Fill in the form
    await user.type(screen.getByLabelText(/Full Name/i), 'John Doe');
    await user.type(screen.getByLabelText(/Student ID Number/i), '12-3456-78');

    const submitButton = screen.getByRole('button', { name: /Register Student/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByLabelText(/Full Name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Student ID Number/i)).toBeDisabled();
  });

  it('should format ID number correctly (NN-NNNN-NN)', () => {
    renderPageWithRfid();

    const idInput = screen.getByLabelText(/Student ID Number/i);
    expect(idInput).toHaveAttribute('placeholder', expect.stringContaining('12-3456-78'));
  });
});
