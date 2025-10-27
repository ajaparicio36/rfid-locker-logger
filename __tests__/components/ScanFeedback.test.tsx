/**
 * Tests for ScanFeedback component
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScanFeedback } from '@/components/ScanFeedback';

describe('ScanFeedback', () => {
  it('should render success feedback', () => {
    render(<ScanFeedback type="success" title="Success!" message="Operation completed" />);
    
    expect(screen.getByText('Success!')).toBeInTheDocument();
    expect(screen.getByText('Operation completed')).toBeInTheDocument();
  });

  it('should render error feedback', () => {
    render(<ScanFeedback type="error" title="Error!" message="Something went wrong" />);
    
    expect(screen.getByText('Error!')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should render warning feedback', () => {
    render(<ScanFeedback type="warning" title="Warning!" message="Please check" />);
    
    expect(screen.getByText('Warning!')).toBeInTheDocument();
    expect(screen.getByText('Please check')).toBeInTheDocument();
  });

  it('should render info feedback', () => {
    render(<ScanFeedback type="info" title="Info" message="Here's some info" />);
    
    expect(screen.getByText('Info')).toBeInTheDocument();
    expect(screen.getByText("Here's some info")).toBeInTheDocument();
  });

  it('should render loading feedback', () => {
    render(<ScanFeedback type="loading" title="Loading..." />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should render without message', () => {
    render(<ScanFeedback type="info" title="Just a title" />);
    
    expect(screen.getByText('Just a title')).toBeInTheDocument();
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
  });
});
