import type { Metadata } from 'next';
import { AdminUsersLimitation } from '@/components/dashboard/admin-users-limitation';

export const metadata: Metadata = {
  title: 'Users',
};

export default function AdminUsersPage() {
  return <AdminUsersLimitation />;
}
