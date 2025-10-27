/**
 * Tests for RFIDInput component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RFIDInput } from '@/components/RFIDInput';

describe('RFIDInput', () => {
  it('should render with label', () => {
    render(<RFIDInput label="Scan Student ID" onSubmit={vi.fn()} />);
    expect(screen.getByText('Scan Student ID')).toBeInTheDocument();
  });

  it('should accept user input', async () => {
    const user = userEvent.setup();
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'RFID123');

    expect(input).toHaveValue('RFID123');
  });

  it('should call onSubmit with trimmed value', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RFIDInput label="Test Label" onSubmit={onSubmit} />);

    const input = screen.getByRole('textbox');
    const button = screen.getByRole('button', { name: /submit/i });

    await user.type(input, '  RFID123  ');
    await user.click(button);

    expect(onSubmit).toHaveBeenCalledWith('RFID123');
  });

  it('should clear input after submission', async () => {
    const user = userEvent.setup();
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} />);

    const input = screen.getByRole('textbox');
    const button = screen.getByRole('button', { name: /submit/i });

    await user.type(input, 'RFID123');
    await user.click(button);

    expect(input).toHaveValue('');
  });

  it('should disable submit button when input is empty', async () => {
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} />);

    const button = screen.getByRole('button', { name: /submit/i });
    expect(button).toBeDisabled();
  });

  it('should enable submit button when input has value', async () => {
    const user = userEvent.setup();
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} />);

    const input = screen.getByRole('textbox');
    const button = screen.getByRole('button', { name: /submit/i });

    await user.type(input, 'RFID123');
    expect(button).not.toBeDisabled();
  });

  it('should handle form submission on Enter key', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RFIDInput label="Test Label" onSubmit={onSubmit} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'RFID123{Enter}');

    expect(onSubmit).toHaveBeenCalledWith('RFID123');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} disabled />);

    const input = screen.getByRole('textbox');
    const button = screen.getByRole('button', { name: /submit/i });

    expect(input).toBeDisabled();
    expect(button).toBeDisabled();
  });

  it('should use custom placeholder', () => {
    render(<RFIDInput label="Test Label" onSubmit={vi.fn()} placeholder="Custom placeholder" />);

    const input = screen.getByPlaceholderText('Custom placeholder');
    expect(input).toBeInTheDocument();
  });
});
