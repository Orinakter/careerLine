import type { Metadata } from 'next';
import { CandidateApplications } from '@/components/dashboard/candidate-applications';

export const metadata: Metadata = {
  title: 'My applications',
};

export default function CandidateApplicationsPage() {
  return <CandidateApplications />;
}
