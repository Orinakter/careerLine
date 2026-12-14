'use client';

import type * as React from 'react';
import { Toaster } from 'sonner';
import { AuthProvider } from './auth-provider';
import { ThemeProvider } from './theme-provider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: 'border border-border bg-card text-card-foreground',
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
