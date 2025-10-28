/**
 * Tests for AdminDashboardPage
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { invoke } from '@tauri-apps/api/core';
import type { ApiResponse } from '@/types/backend';
import { useAuthStore } from '@/stores/authStore';
import {
  mockAdmin,
  mockLogWithDetails,
  mockCompletedLogWithDetails,
} from '@test/mockData';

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

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set up authenticated admin
    useAuthStore.setState({
      admin: mockAdmin,
      token: 'test-token',
    });

    // Default mock response for logs
    vi.mocked(invoke).mockResolvedValue({
      success: true,
      data: [mockLogWithDetails, mockCompletedLogWithDetails],
    } as ApiResponse<any>);
  });

  const renderPage = () => {
    return render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    );
  };

  it('should render dashboard with admin name', () => {
    renderPage();

    expect(screen.getByText(/Admin Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Test Admin/i)).toBeInTheDocument();
  });

  it('should fetch and display logs on mount', async () => {
    renderPage();

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('get_filtered_logs', expect.any(Object));
    });

    // Check if log data is displayed in the table
    await waitFor(() => {
      expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0);
      expect(screen.getAllByText('12-3456-78').length).toBeGreaterThan(0);
    });
  });

  it('should display date range filters', () => {
    renderPage();

    expect(screen.getByText(/Start Date/i)).toBeInTheDocument();
    expect(screen.getByText(/End Date/i)).toBeInTheDocument();
  });

  it('should display status filter', () => {
    renderPage();

    // Check that the Status label exists
    expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
  });

  it('should have export CSV button', () => {
    renderPage();

    expect(screen.getByRole('button', { name: /Export CSV/i })).toBeInTheDocument();
  });

  it('should trigger download when export CSV button is clicked', async () => {
    const user = userEvent.setup();
    
    // Mock URL.createObjectURL and URL.revokeObjectURL
    const mockCreateObjectURL = vi.fn(() => 'blob:mock-url');
    const mockRevokeObjectURL = vi.fn();
    global.URL.createObjectURL = mockCreateObjectURL;
    global.URL.revokeObjectURL = mockRevokeObjectURL;
    
    // Mock document.createElement to spy on link creation
    const mockClick = vi.fn();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
      const element = originalCreateElement(tagName);
      if (tagName === 'a') {
        element.click = mockClick;
      }
      return element;
    });

    renderPage();

    const exportButton = screen.getByRole('button', { name: /Export CSV/i });
    await user.click(exportButton);

    // Verify download was triggered
    expect(mockCreateObjectURL).toHaveBeenCalled();
    expect(mockClick).toHaveBeenCalled();
    expect(mockRevokeObjectURL).toHaveBeenCalled();
  });

  it('should have logout button', () => {
    renderPage();

    const logoutButton = screen.getByRole('button', { name: /Logout/i });
    expect(logoutButton).toBeInTheDocument();
  });

  it('should have home button', () => {
    renderPage();

    const homeButton = screen.getByRole('button', { name: /Home/i });
    expect(homeButton).toBeInTheDocument();
  });

  it('should have lockers button', () => {
    renderPage();

    const lockersButton = screen.getByRole('button', { name: /Lockers/i });
    expect(lockersButton).toBeInTheDocument();
  });

  it('should navigate to lockers page when lockers button clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const lockersButton = screen.getByRole('button', { name: /Lockers/i });
    await user.click(lockersButton);

    expect(mockNavigate).toHaveBeenCalledWith('/admin/lockers');
  });

  it('should navigate to home when home button clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const homeButton = screen.getByRole('button', { name: /Home/i });
    await user.click(homeButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('should logout and clear auth when logout button clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const logoutButton = screen.getByRole('button', { name: /Logout/i });
    await user.click(logoutButton);

    expect(useAuthStore.getState().admin).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('should update filters and refetch logs when date changes', async () => {
    const user = userEvent.setup();
    renderPage();

    // Wait for initial load
    await waitFor(() => {
      expect(invoke).toHaveBeenCalledTimes(1);
    });

    // Change start date
    const startDateInput = screen.getByLabelText(/Start Date/i);
    await user.clear(startDateInput);
    await user.type(startDateInput, '2025-10-01');

    // Should refetch logs with new date
    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('get_filtered_logs', {
        filter: expect.objectContaining({
          start_date: '2025-10-01',
        }),
      });
    });
  });

  it('should display error message when logs fetch fails', async () => {
    vi.mocked(invoke).mockResolvedValue({
      success: false,
      error: {
        type: 'DatabaseError',
        message: 'Failed to fetch logs',
      },
    } as ApiResponse<never>);

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Failed to fetch logs/i)).toBeInTheDocument();
    });
  });

  it('should show loading state while fetching logs', () => {
    vi.mocked(invoke).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    renderPage();

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('should display active and completed logs with badges', async () => {
    renderPage();

    await waitFor(() => {
      // Check for status badges in the table
      expect(screen.getByText('active')).toBeInTheDocument();
      expect(screen.getByText('completed')).toBeInTheDocument();
    });
  });

  it('should format dates correctly in the table', async () => {
    renderPage();

    await waitFor(() => {
      // The dates from mockData should be formatted (check for any formatted date)
      const formattedDates = screen.getAllByText(/Oct 27, 2025/i);
      expect(formattedDates.length).toBeGreaterThan(0);
    });
  });

  it('should show "No logs found" when no data', async () => {
    vi.mocked(invoke).mockResolvedValue({
      success: true,
      data: [],
    } as ApiResponse<any>);

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/No logs found/i)).toBeInTheDocument();
    });
  });

  it('should allow filtering by date range', async () => {
    const user = userEvent.setup();
    renderPage();

    // Wait for initial load
    await waitFor(() => {
      expect(invoke).toHaveBeenCalledTimes(1);
    });

    // Change end date
    const endDateInput = screen.getByLabelText(/End Date/i);
    await user.clear(endDateInput);
    await user.type(endDateInput, '2025-10-31');

    // Should refetch with new date range
    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('get_filtered_logs', {
        filter: expect.objectContaining({
          end_date: '2025-10-31',
        }),
      });
    });
  });

  it('should display locker numbers in the table', async () => {
    renderPage();

    await waitFor(() => {
      // Check that locker numbers are displayed
      expect(screen.getByText('A-101')).toBeInTheDocument();
      expect(screen.getByText('B-202')).toBeInTheDocument();
    });
  });

  it('should display locker column header', async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Locker')).toBeInTheDocument();
    });
  });
});
