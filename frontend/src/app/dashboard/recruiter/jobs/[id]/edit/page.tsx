import type { Metadata } from 'next';
import { JobEditView } from '@/components/dashboard/job-edit-view';

export const metadata: Metadata = {
  title: 'Edit job',
};

export default async function RecruiterEditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <JobEditView jobId={id} />;
}
