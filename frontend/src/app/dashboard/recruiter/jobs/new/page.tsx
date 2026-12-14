import type { Metadata } from 'next';
import { JobCreateView } from '@/components/dashboard/job-create-view';

export const metadata: Metadata = {
  title: 'Create job',
};

export default function RecruiterCreateJobPage() {
  return <JobCreateView />;
}
