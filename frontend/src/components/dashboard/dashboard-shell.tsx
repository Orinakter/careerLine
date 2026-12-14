'use client';

import * as React from 'react';
import {
  BriefcaseBusiness,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatEnumLabel } from '@/lib/utils';

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}

interface DashboardSidebarProps {
  title: string;
  items: DashboardNavItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function DashboardSidebar({
  title,
  items,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  React.useEffect(() => {
    onCloseMobile();
  }, [pathname, onCloseMobile]);

  const activeHref = React.useMemo(() => {
    const matches = items
      .filter(
        (item) =>
          pathname === item.href ||
          (!item.exact && pathname.startsWith(`${item.href}/`)),
      )
      .map((item) => item.href)
      .sort((a, b) => b.length - a.length);
    return matches[0] ?? null;
  }, [items, pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileOpen, onCloseMobile]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    router.push('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-card">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BriefcaseBusiness className="h-4 w-4" />
            </span>
            <span>CareerLine</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-4 py-4">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <nav
            aria-label={title}
            className="mt-2.5 flex flex-col space-y-1"
          >
            {items.map((item) => {
              const isActive = item.href === activeHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-border p-4 space-y-3">
        <Link
          href="/jobs"
          className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
        >
          <span>Browse Public Jobs</span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </Link>

        {user && (
          <div className="rounded-lg border border-border p-3">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <Badge variant="accent">{formatEnumLabel(user.role)}</Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="h-7 px-2 text-xs text-destructive hover:text-destructive"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 cursor-default bg-black/50"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
            tabIndex={-1}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-card shadow-xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

interface DashboardHeaderProps {
  workspaceLabel: string;
  onOpenMobileSidebar: () => void;
}

export function DashboardHeader({
  workspaceLabel,
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="outline"
          size="icon"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation sidebar"
          className="h-9 w-9 shrink-0 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {workspaceLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {user && (
          <Badge variant="outline" className="hidden sm:inline-flex">
            {formatEnumLabel(user.role)}
          </Badge>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}

interface DashboardShellProps {
  workspaceTitle: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  workspaceTitle,
  navItems,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const closeMobile = React.useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen w-full bg-background">
      <DashboardSidebar
        title={workspaceTitle}
        items={navItems}
        mobileOpen={mobileOpen}
        onCloseMobile={closeMobile}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          workspaceLabel={workspaceTitle}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
