import type { Metadata } from 'next';
import { RecruiterOverview } from '@/components/dashboard/recruiter-overview';

export const metadata: Metadata = {
  title: 'Recruiter overview',
};

export default function RecruiterDashboardPage() {
  return <RecruiterOverview />;
}
