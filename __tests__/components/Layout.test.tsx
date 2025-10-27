/**
 * Tests for Layout component
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Layout } from '@/components/Layout';

describe('Layout', () => {
  it('should render children', () => {
    render(
      <Layout>
        <div>Test Content</div>
      </Layout>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should render title when provided', () => {
    render(
      <Layout title="Test Title">
        <div>Content</div>
      </Layout>
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('should not render header when no title', () => {
    render(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <Layout className="custom-class">
        <div>Content</div>
      </Layout>
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});
