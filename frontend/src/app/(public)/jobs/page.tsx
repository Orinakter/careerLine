import type { Metadata } from 'next';
import { JobsBrowser } from '@/components/jobs/jobs-browser';
import { InlineAlert } from '@/components/shared/inline-alert';
import { getPublishedJobsServer } from '@/lib/server-api';
import type { JobType, WorkplaceType } from '@/types/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Browse jobs',
  description:
    'Browse every published role on CareerLine. Filter by employment type, workplace, and location.',
};

const JOB_TYPES: JobType[] = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'];
const WORKPLACE_TYPES: WorkplaceType[] = ['ONSITE', 'REMOTE', 'HYBRID'];

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = first(params.q) ?? '';
  const typeParam = first(params.type);
  const workplaceParam = first(params.workplace);

  const initialJobType =
    typeParam && JOB_TYPES.includes(typeParam as JobType)
      ? (typeParam as JobType)
      : 'ALL';
  const initialWorkplaceType =
    workplaceParam && WORKPLACE_TYPES.includes(workplaceParam as WorkplaceType)
      ? (workplaceParam as WorkplaceType)
      : 'ALL';

  const jobs = await getPublishedJobsServer();

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          The job board
        </p>
        <h1 className="mt-3 text-balance font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
          Open roles, honestly listed.
        </h1>
        <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every role below comes from a company hiring directly on CareerLine.
          Filter by the things that actually matter to you — contract type,
          workplace, and location.
        </p>
      </div>

      {jobs.length === 0 && (
        <div className="mt-8">
          <InlineAlert variant="warning" title="The public feed is empty">
            The backend returned no published roles. This can mean there are
            genuinely no live posts, or the API at{' '}
            <code className="font-mono text-xs">http://localhost:5000</code> is
            not reachable.
          </InlineAlert>
        </div>
      )}

      <div className="mt-8">
        <JobsBrowser
          jobs={jobs}
          initialQuery={query}
          initialJobType={initialJobType}
          initialWorkplaceType={initialWorkplaceType}
        />
      </div>
    </div>
  );
}
