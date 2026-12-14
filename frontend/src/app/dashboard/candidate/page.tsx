import type { Metadata } from 'next';
import { CandidateOverview } from '@/components/dashboard/candidate-overview';

export const metadata: Metadata = {
  title: 'Candidate overview',
};

export default function CandidateDashboardPage() {
  return <CandidateOverview />;
}
