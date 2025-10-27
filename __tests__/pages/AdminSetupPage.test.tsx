import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AdminSetupPage } from '@/pages/AdminSetupPage';
import { invoke } from '@tauri-apps/api/core';
import type { ApiResponse } from '@/types/backend';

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

describe('AdminSetupPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderPage = () => {
    return render(
      <BrowserRouter>
        <AdminSetupPage />
      </BrowserRouter>
    );
  };

  it('should render setup form', () => {
    renderPage();

    expect(screen.getByText(/Admin Setup/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Admin Account/i })).toBeInTheDocument();
  });

  it('should show validation errors for empty fields', async () => {
    const user = userEvent.setup();
    renderPage();

    const submitButton = screen.getByRole('button', { name: /Create Admin Account/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Name is required/i)).toBeInTheDocument();
    });
  });

  it('should show validation error for short password', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/Name/i), 'Admin User');
    await user.type(screen.getByLabelText(/Email/i), 'admin@university.edu');
    
    const passwordInput = screen.getByLabelText(/Password/i);
    await user.type(passwordInput, 'short');

    const submitButton = screen.getByRole('button', { name: /Create Admin Account/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    });
  });

  it('should successfully create admin and redirect', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<{ admin: any; token: string }> = {
      success: true,
      data: {
        admin: {
          id: 1,
          name: 'Admin User',
          email: 'admin@university.edu',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        token: 'mock-jwt-token',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);

    renderPage();

    // Fill in the form
    await user.type(screen.getByLabelText(/Name/i), 'Admin User');
    await user.type(screen.getByLabelText(/Email/i), 'admin@university.edu');
    await user.type(screen.getByLabelText(/Password/i), 'SecurePassword123');

    const submitButton = screen.getByRole('button', { name: /Create Admin Account/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('setup_admin', {
        request: {
          name: 'Admin User',
          email: 'admin@university.edu',
          password: 'SecurePassword123',
        },
      });
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
    });
  });

  it('should display error message on failed setup', async () => {
    const user = userEvent.setup();
    const mockResponse: ApiResponse<never> = {
      success: false,
      error: {
        type: 'Conflict',
        message: 'Admin already exists',
      },
    };

    vi.mocked(invoke).mockResolvedValue(mockResponse);

    renderPage();

    // Fill in the form
    await user.type(screen.getByLabelText(/Name/i), 'Admin User');
    await user.type(screen.getByLabelText(/Email/i), 'admin@university.edu');
    await user.type(screen.getByLabelText(/Password/i), 'SecurePassword123');

    const submitButton = screen.getByRole('button', { name: /Create Admin Account/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Admin already exists/i)).toBeInTheDocument();
    });
  });

  it('should disable form while submitting', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)));

    renderPage();

    // Fill in the form
    await user.type(screen.getByLabelText(/Name/i), 'Admin User');
    await user.type(screen.getByLabelText(/Email/i), 'admin@university.edu');
    await user.type(screen.getByLabelText(/Password/i), 'SecurePassword123');

    const submitButton = screen.getByRole('button', { name: /Create Admin Account/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByLabelText(/Name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Email/i)).toBeDisabled();
    expect(screen.getByLabelText(/Password/i)).toBeDisabled();
  });
});
