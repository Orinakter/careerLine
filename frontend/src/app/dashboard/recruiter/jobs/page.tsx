import type { Metadata } from 'next';
import { RecruiterJobsManager } from '@/components/dashboard/recruiter-jobs-manager';

export const metadata: Metadata = {
  title: 'My job posts',
};

export default function RecruiterJobsPage() {
  return <RecruiterJobsManager />;
}
