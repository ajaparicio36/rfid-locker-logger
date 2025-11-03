/**
 * Tests for StudentListPage
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { StudentListPage } from '@/pages/StudentListPage';
import { studentApi } from '@/services/api';
import type { Student } from '@/types/backend';

// Mock the API
vi.mock('@/services/api', () => ({
  studentApi: {
    getAll: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockStudents: Student[] = [
  {
    id: 1,
    full_name: 'John Doe',
    id_number: '12-3456-78',
    created_at: '2025-01-01T10:00:00',
    updated_at: '2025-01-01T10:00:00',
  },
  {
    id: 2,
    full_name: 'Jane Smith',
    id_number: '23-4567-89',
    created_at: '2025-01-02T11:00:00',
    updated_at: '2025-01-02T11:00:00',
  },
];

describe('StudentListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state', () => {
    vi.mocked(studentApi.getAll).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Loading students/i)).toBeInTheDocument();
  });

  it('should render students list', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: mockStudents,
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('12-3456-78')).toBeInTheDocument();
      expect(screen.getByText('23-4567-89')).toBeInTheDocument();
    });
  });

  it('should render empty state when no students', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: [],
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/No students registered yet/i)).toBeInTheDocument();
    });
  });

  it('should render error state', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: false,
      error: {
        type: 'InternalError',
        message: 'Failed to fetch students',
      },
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to fetch students/i)).toBeInTheDocument();
    });
  });

  it('should display correct count of students', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: mockStudents,
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/2 students registered/i)).toBeInTheDocument();
    });
  });

  it('should show export button when students exist', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: mockStudents,
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      const exportButton = screen.getByText(/Export CSV/i);
      expect(exportButton).toBeInTheDocument();
      expect(exportButton).not.toBeDisabled();
    });
  });

  it('should disable export button when no students', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: [],
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      const exportButton = screen.getByText(/Export CSV/i);
      expect(exportButton).toBeInTheDocument();
      expect(exportButton).toBeDisabled();
    });
  });

  it('should show delete button for each student', async () => {
    vi.mocked(studentApi.getAll).mockResolvedValue({
      success: true,
      data: mockStudents,
    });

    render(
      <BrowserRouter>
        <StudentListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      const deleteButtons = screen.getAllByText(/Delete/i);
      expect(deleteButtons).toHaveLength(2);
    });
  });
});
