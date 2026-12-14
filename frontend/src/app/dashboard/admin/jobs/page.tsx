import type { Metadata } from 'next';
import { AdminJobsManager } from '@/components/dashboard/admin-jobs-manager';

export const metadata: Metadata = {
  title: 'Jobs',
};

export default function AdminJobsPage() {
  return <AdminJobsManager />;
}
