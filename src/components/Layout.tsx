/**
 * Layout Component
 * 
 * Main layout wrapper for pages
 */

import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  className?: string;
}

export function Layout({ children, title, className = '' }: LayoutProps) {
  return (
    <div className={`min-h-screen bg-background ${className}`}>
      {title && (
        <header className="border-b">
          <div className="container mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold">{title}</h1>
          </div>
        </header>
      )}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
