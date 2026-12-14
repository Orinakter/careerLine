import type { Metadata } from 'next';
import { RecruiterApplicationsManager } from '@/components/dashboard/recruiter-applications-manager';

export const metadata: Metadata = {
  title: 'Manage applications',
};

export default function RecruiterApplicationsPage() {
  return <RecruiterApplicationsManager />;
}
