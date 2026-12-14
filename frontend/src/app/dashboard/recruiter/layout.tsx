'use client';

import {
  BriefcaseBusiness,
  Building2,
  LayoutDashboard,
  PlusCircle,
  Users,
} from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import {
  DashboardShell,
  type DashboardNavItem,
} from '@/components/dashboard/dashboard-shell';

const navItems: DashboardNavItem[] = [
  {
    href: '/dashboard/recruiter',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/recruiter/company',
    label: 'Company Profile',
    icon: <Building2 className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/recruiter/jobs',
    label: 'My Job Posts',
    icon: <BriefcaseBusiness className="h-4 w-4" />,
    exact: false,
  },
  {
    href: '/dashboard/recruiter/jobs/new',
    label: 'Create Job',
    icon: <PlusCircle className="h-4 w-4" />,
    exact: true,
  },
  {
    href: '/dashboard/recruiter/applications',
    label: 'Applications',
    icon: <Users className="h-4 w-4" />,
    exact: true,
  },
];

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={['RECRUITER']}>
      <DashboardShell workspaceTitle="Recruiter workspace" navItems={navItems}>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
