/**
 * Tests for Layout component
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Layout } from "@/components/Layout";

const renderWithRouter = (ui: React.ReactElement, { route = "/" } = {}) =>
  render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>);

describe("Layout", () => {
  it("should render children", () => {
    renderWithRouter(
      <Layout>
        <div>Test Content</div>
      </Layout>,
    );

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("should render title when provided", () => {
    renderWithRouter(
      <Layout title="Test Title">
        <div>Content</div>
      </Layout>,
    );

    expect(screen.getByText("Test Title")).toBeInTheDocument();
  });

  it("should render Bauhaus nav bar with links", () => {
    renderWithRouter(
      <Layout>
        <div>Content</div>
      </Layout>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("RFID Locker")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = renderWithRouter(
      <Layout className="custom-class">
        <div>Content</div>
      </Layout>,
    );

    expect(container.firstChild).toHaveClass("custom-class");
  });
});
