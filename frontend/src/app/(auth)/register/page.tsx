import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/register-form';
import { safeNextPath } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a candidate or recruiter account on CareerLine.',
};

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(first(params.next));
  const roleParam = first(params.role);
  const initialRole = roleParam === 'recruiter' ? 'RECRUITER' : 'CANDIDATE';

  return <RegisterForm initialRole={initialRole} nextPath={nextPath} />;
}
