/**
 * Layout Component — Bauhaus Design System
 *
 * Bauhaus nav: cream bg, 2px navy bottom border, logo left,
 * centered nav links (hidden mobile), CTA right.
 */

import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  className?: string;
  /** Hide the navigation bar (kiosk / scan-flow screens) */
  hideNav?: boolean;
}

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/deposit", label: "Deposit" },
  { to: "/register", label: "Register" },
];

export function Layout({
  children,
  title,
  className = "",
  hideNav = false,
}: LayoutProps) {
  const location = useLocation();

  /* ── Kiosk / full-screen mode (no nav) ── */
  if (hideNav) {
    return (
      <div className={`min-h-screen bg-cream ${className}`}>{children}</div>
    );
  }

  /* ── Standard layout with nav bar ── */
  return (
    <div className={`min-h-screen bg-cream ${className}`}>
      {/* Bauhaus Navigation Bar */}
      <header className="bg-cream border-b-2 border-navy px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Logo — navy square + italic uppercase brand */}
          <Link to="/" className="flex items-center gap-3 no-underline">
            <div className="w-8 h-8 bg-navy" />
            <span className="text-navy font-black text-lg uppercase italic tracking-widest">
              Locker Management System
            </span>
          </Link>

          {/* Centered Nav Links — hidden on mobile */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`uppercase font-bold text-sm tracking-widest no-underline transition-colors ${
                  location.pathname === to
                    ? "text-cobalt"
                    : "text-navy hover:text-cobalt"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* CTA Button — right side */}
          <Link
            to="/login"
            className="bg-navy text-cream uppercase font-black text-sm tracking-widest px-5 py-2 no-underline hover:bg-cobalt transition-colors"
          >
            Admin
          </Link>
        </div>
      </header>

      {/* Page Title (optional) */}
      {title && (
        <div className="max-w-7xl mx-auto px-6 pt-8">
          <h1 className="text-3xl font-black uppercase tracking-tighter text-navy">
            {title}
          </h1>
          <div className="w-20 h-2 bg-navy mt-2" />
        </div>
      )}

      {/* Page Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
