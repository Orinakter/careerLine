import type { Metadata } from 'next';
import { CandidateProfileForm } from '@/components/dashboard/candidate-profile-form';

export const metadata: Metadata = {
  title: 'My profile',
};

export default function CandidateProfilePage() {
  return <CandidateProfileForm />;
}
