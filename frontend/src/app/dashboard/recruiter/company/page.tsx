import type { Metadata } from 'next';
import { CompanyProfileManager } from '@/components/dashboard/company-profile-manager';

export const metadata: Metadata = {
  title: 'Company profile',
};

export default function RecruiterCompanyPage() {
  return <CompanyProfileManager />;
}
