import type { Metadata } from 'next';
import { AdminCompaniesDirectory } from '@/components/dashboard/admin-companies-directory';

export const metadata: Metadata = {
  title: 'Companies',
};

export default function AdminCompaniesPage() {
  return <AdminCompaniesDirectory />;
}
