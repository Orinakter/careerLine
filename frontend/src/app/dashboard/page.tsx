import { redirect } from 'next/navigation';
import { getCurrentUserServer } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function DashboardIndexPage() {
  const user = await getCurrentUserServer();

  if (!user) {
    redirect('/login?next=%2Fdashboard');
  }

  if (user.role === 'ADMIN') redirect('/dashboard/admin');
  if (user.role === 'RECRUITER') redirect('/dashboard/recruiter');
  redirect('/dashboard/candidate');
}
