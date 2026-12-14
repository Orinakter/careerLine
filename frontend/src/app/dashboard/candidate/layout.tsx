'use client';

import { FileText, LayoutDashboard, Search, UserRound } from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import {
  DashboardShell,
  type DashboardNavItem,
} from '@/components/dashboard/dashboard-shell';

const navItems: DashboardNavItem[] = [
  {
    href: '/dashboard/candidate',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/candidate/profile',
    label: 'My Profile',
    icon: <UserRound className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/candidate/applications',
    label: 'My Applications',
    icon: <FileText className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/jobs',
    label: 'Browse Jobs',
    icon: <Search className="h-4 w-4" />,
    exact: true,
  },
];

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={['CANDIDATE']}>
      <DashboardShell workspaceTitle="Candidate workspace" navItems={navItems}>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
