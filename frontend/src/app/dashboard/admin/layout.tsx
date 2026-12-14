'use client';

import {
  BriefcaseBusiness,
  Building2,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import {
  DashboardShell,
  type DashboardNavItem,
} from '@/components/dashboard/dashboard-shell';

const navItems: DashboardNavItem[] = [
  {
    href: '/dashboard/admin',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/admin/users',
    label: 'Users',
    icon: <Users className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/admin/companies',
    label: 'Companies',
    icon: <Building2 className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/admin/jobs',
    label: 'Jobs',
    icon: <BriefcaseBusiness className="h-4 w-4" />,
    exact: true,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <DashboardShell workspaceTitle="Admin workspace" navItems={navItems}>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
