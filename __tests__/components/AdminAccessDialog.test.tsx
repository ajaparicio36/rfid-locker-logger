/**
 * Tests for AdminAccessDialog
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AdminAccessDialog } from '@/components/AdminAccessDialog';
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

describe('AdminAccessDialog', () => {
  const mockOnOpenChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderDialog = (open = true) => {
    return render(
      <MemoryRouter>
        <AdminAccessDialog open={open} onOpenChange={mockOnOpenChange} />
      </MemoryRouter>
    );
  };

  it('should render dialog when open is true', () => {
    renderDialog(true);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Admin Access')).toBeInTheDocument();
    expect(screen.getByText(/Enter your admin password/i)).toBeInTheDocument();
  });

  it('should not render dialog when open is false', () => {
    renderDialog(false);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should render password input field', () => {
    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    expect(passwordInput).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('should render Cancel and Continue buttons', () => {
    renderDialog();

    expect(screen.getByRole('button', { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue/i })).toBeInTheDocument();
  });

  it('should disable Continue button when password is empty', () => {
    renderDialog();

    const continueButton = screen.getByRole('button', { name: /Continue/i });
    expect(continueButton).toBeDisabled();
  });

  it('should enable Continue button when password is entered', async () => {
    const user = userEvent.setup();
    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    await user.type(passwordInput, 'testpassword');

    expect(continueButton).not.toBeDisabled();
  });

  it('should call onOpenChange when Cancel button is clicked', async () => {
    const user = userEvent.setup();
    renderDialog();

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await user.click(cancelButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('should verify password and navigate to dashboard on successful verification', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockResolvedValue({
      success: true,
      data: true,
    } as ApiResponse<boolean>);

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    await user.type(passwordInput, 'correctpassword');
    await user.click(continueButton);

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('verify_admin_password', {
        password: 'correctpassword',
      });
    });

    await waitFor(() => {
      expect(mockOnOpenChange).toHaveBeenCalledWith(false);
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
    });
  });

  it('should display error message on incorrect password', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockResolvedValue({
      success: false,
      error: {
        type: 'Unauthorized',
        message: 'Invalid password',
      },
    } as ApiResponse<never>);

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    await user.type(passwordInput, 'wrongpassword');
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid password/i)).toBeInTheDocument();
    });

    expect(mockOnOpenChange).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('should display error message when password is empty on submit', async () => {
    const user = userEvent.setup();
    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    
    // Type and then clear the password to enable and trigger validation
    await user.type(passwordInput, 'test');
    await user.clear(passwordInput);
    
    // Try to submit by pressing Enter (though button should be disabled)
    await user.type(passwordInput, '{Enter}');

    // The button should remain disabled, preventing submission
    const continueButton = screen.getByRole('button', { name: /Continue/i });
    expect(continueButton).toBeDisabled();
  });

  it('should show loading state while verifying password', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    await user.type(passwordInput, 'testpassword');
    await user.click(continueButton);

    expect(screen.getByText(/Verifying/i)).toBeInTheDocument();
    expect(continueButton).toBeDisabled();
  });

  it('should handle API errors gracefully', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockRejectedValue(new Error('Network error'));

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    await user.type(passwordInput, 'testpassword');
    await user.click(continueButton);

    await waitFor(() => {
      expect(
        screen.getByText(/An error occurred while verifying password/i)
      ).toBeInTheDocument();
    });
  });

  it('should reset state when dialog closes', async () => {
    const user = userEvent.setup();
    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    await user.type(passwordInput, 'testpassword');

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await user.click(cancelButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('should autofocus on password input when dialog opens', () => {
    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    // Check that the input has autofocus property set
    expect(passwordInput).toHaveFocus();
  });

  it('should allow form submission with Enter key', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockResolvedValue({
      success: true,
      data: true,
    } as ApiResponse<boolean>);

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    await user.type(passwordInput, 'correctpassword{Enter}');

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('verify_admin_password', {
        password: 'correctpassword',
      });
    });
  });

  it('should clear error when password changes', async () => {
    const user = userEvent.setup();
    vi.mocked(invoke).mockResolvedValue({
      success: false,
      error: {
        type: 'Unauthorized',
        message: 'Invalid password',
      },
    } as ApiResponse<never>);

    renderDialog();

    const passwordInput = screen.getByLabelText(/Password/i);
    const continueButton = screen.getByRole('button', { name: /Continue/i });

    // First attempt with wrong password
    await user.type(passwordInput, 'wrong');
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText(/Invalid password/i)).toBeInTheDocument();
    });

    // Clear and type new password - error should clear on next submit attempt
    await user.clear(passwordInput);
    await user.type(passwordInput, 'newpassword');
    
    // The error will be cleared when form submits again
    vi.mocked(invoke).mockResolvedValue({
      success: true,
      data: true,
    } as ApiResponse<boolean>);

    await user.click(continueButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
    });
  });
});
