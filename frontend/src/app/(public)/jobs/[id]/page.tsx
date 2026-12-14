import type { Metadata } from 'next';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CircleDollarSign,
  Globe,
  MapPin,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { ArtworkImage } from '@/components/shared/artwork-image';
import { notFound } from 'next/navigation';
import { ApplyDialog } from '@/components/jobs/apply-dialog';
import { CompanyMark } from '@/components/shared/company-mark';
import { InlineAlert } from '@/components/shared/inline-alert';
import { ApplicationStatusBadge, JobStatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  getCompanyCover,
  representativeImageNote,
} from '@/lib/imagery';
import {
  getCurrentUserServer,
  getJobServer,
  getPublishedJobsServer,
  serverFetch,
} from '@/lib/server-api';
import { formatDate, formatEnumLabel, formatSalaryRange } from '@/lib/utils';
import type { Application } from '@/types/api';

export const dynamic = 'force-dynamic';

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: JobPageProps): Promise<Metadata> {
  const { id } = await params;
  const { data: job } = await getJobServer(id);

  if (!job) {
    return { title: 'Role not found' };
  }

  return {
    title: `${job.title} at ${job.company.name}`,
    description: `${formatEnumLabel(job.jobType)} · ${formatEnumLabel(job.workplaceType)} · ${job.location}. ${job.description.slice(0, 150)}...`,
  };
}

function DescriptionBody({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).filter((block) => block.trim() !== '');

  return (
    <div className="space-y-5 text-sm leading-7 text-muted-foreground sm:text-[0.9375rem]">
      {blocks.map((block, index) => {
        const lines = block.split('\n');
        const isList = lines.every((line) => line.trim().startsWith('- '));

        if (isList) {
          return (
            <ul key={index} className="space-y-1.5 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="list-disc pl-1 marker:text-primary">
                  {line.trim().replace(/^-\s*/, '')}
                </li>
              ))}
            </ul>
          );
        }

        const isShortHeading =
          lines.length === 1 &&
          block.length <= 70 &&
          !block.trim().endsWith('.');

        if (isShortHeading) {
          return (
            <h3
              key={index}
              className="pt-1 text-base font-semibold text-foreground"
            >
              {block}
            </h3>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export default async function JobDetailPage({ params }: JobPageProps) {
  const { id } = await params;

  const [jobResult, viewer] = await Promise.all([
    getJobServer(id),
    getCurrentUserServer(),
  ]);

  if (jobResult.status === 404 || jobResult.status === 400) {
    notFound();
  }

  if (!jobResult.data) {
    return (
      <div className="container-page py-16">
        <InlineAlert variant="error" title="This role could not be loaded">
          {jobResult.message ??
            'The backend did not return this job. Please try again shortly.'}
        </InlineAlert>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/jobs">
            <ArrowLeft className="h-4 w-4" />
            Back to all jobs
          </Link>
        </Button>
      </div>
    );
  }

  const job = jobResult.data;
  const cover = getCompanyCover(job.company.id);
  const secondaryCover = getCompanyCover(job.company.id, 1);

  const [applications, publishedJobs] = await Promise.all([
    viewer?.role === 'CANDIDATE'
      ? getApplicationsForViewer()
      : Promise.resolve<Application[]>([]),
    getPublishedJobsServer(),
  ]);

  const existingApplication = applications.find(
    (application) => application.jobId === job.id,
  );

  const relatedJobs = publishedJobs
    .filter(
      (related) => related.company.id === job.company.id && related.id !== job.id,
    )
    .slice(0, 3);

  return (
    <div>
      <div className="border-b border-border bg-card/40">
        <div className="container-page py-6 sm:py-8">
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <div className="relative h-32 w-full sm:h-40">
              <ArtworkImage
                src={cover.src}
                alt={cover.alt}
                fill
                priority
                sizes="(min-width: 1024px) 80rem, 100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/30"
              />
              <nav
                aria-label="Breadcrumb"
                className="absolute inset-x-4 top-4 text-xs text-white/80"
              >
                <ol className="flex flex-wrap items-center gap-1.5">
                  <li>
                    <Link href="/jobs" className="hover:text-white">
                      Jobs
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href={`/companies/${job.company.id}`}
                      className="hover:text-white"
                    >
                      {job.company.name}
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li className="max-w-[16rem] truncate text-white">
                    {job.title}
                  </li>
                </ol>
              </nav>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="accent">{formatEnumLabel(job.jobType)}</Badge>
            <Badge variant="secondary">
              {formatEnumLabel(job.workplaceType)}
            </Badge>
            {job.status !== 'PUBLISHED' && <JobStatusBadge status={job.status} />}
          </div>

          <h1 className="mt-3 max-w-3xl text-balance font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
            {job.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link
              href={`/companies/${job.company.id}`}
              className="flex items-center gap-2 font-medium text-foreground hover:text-primary"
            >
              <CompanyMark name={job.company.name} size="sm" />
              {job.company.name}
            </Link>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              Posted {formatDate(job.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="container-page grid grid-cols-1 gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-12">
        <div className="min-w-0">
          {job.status !== 'PUBLISHED' && (
            <InlineAlert
              variant="warning"
              title="This role is not published"
              className="mb-6"
            >
              It is visible to you because you are signed in as the job owner or
              an administrator. Candidates cannot see or apply to this listing
              until it is published.
            </InlineAlert>
          )}

          <section aria-labelledby="about-role">
            <h2
              id="about-role"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              About the role
            </h2>
            <div className="mt-4">
              <DescriptionBody text={job.description} />
            </div>
          </section>

          <Separator className="my-8" />

          <section aria-labelledby="role-facts">
            <h2
              id="role-facts"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              At a glance
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  icon: BriefcaseBusiness,
                  label: 'Employment',
                  value: formatEnumLabel(job.jobType),
                },
                {
                  icon: MapPin,
                  label: 'Workplace',
                  value: `${formatEnumLabel(job.workplaceType)} · ${job.location}`,
                },
                {
                  icon: CircleDollarSign,
                  label: 'Compensation',
                  value: formatSalaryRange(job.salaryMin, job.salaryMax),
                },
                {
                  icon: Building2,
                  label: 'Industry',
                  value: job.company.industry ?? 'Not specified',
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-lg border border-border bg-card p-4"
                >
                  <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <fact.icon className="h-3.5 w-3.5" />
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-foreground">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {relatedJobs.length > 0 && (
            <>
              <Separator className="my-8" />
              <section aria-labelledby="more-roles">
                <div className="flex items-center justify-between gap-4">
                  <h2
                    id="more-roles"
                    className="text-lg font-semibold tracking-tight text-foreground"
                  >
                    More roles at {job.company.name}
                  </h2>
                  <Link
                    href={`/companies/${job.company.id}`}
                    className="text-sm font-semibold text-primary"
                  >
                    View company
                  </Link>
                </div>
                <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                  {relatedJobs.map((related) => (
                    <li key={related.id}>
                      <Link
                        href={`/jobs/${related.id}`}
                        className="flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-secondary/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {related.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {formatEnumLabel(related.workplaceType)} ·{' '}
                            {related.location}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardContent className="space-y-5 p-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Compensation
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-foreground">
                  {formatSalaryRange(job.salaryMin, job.salaryMax)}
                </p>
              </div>

              <Separator />

              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <BriefcaseBusiness className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">
                    {formatEnumLabel(job.jobType)}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">
                    {formatEnumLabel(job.workplaceType)} · {job.location}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">
                    Posted {formatDate(job.createdAt)}
                  </span>
                </li>
              </ul>

              <div className="border-t border-border pt-5">
                {existingApplication ? (
                  <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                        You have applied
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <ApplicationStatusBadge
                        status={existingApplication.status}
                      />
                      <span className="text-xs text-emerald-800/80 dark:text-emerald-200/70">
                        {formatDate(existingApplication.createdAt)}
                      </span>
                    </div>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href="/dashboard/candidate/applications">
                        Track application
                      </Link>
                    </Button>
                  </div>
                ) : !viewer ? (
                  <div className="space-y-3">
                    <Button asChild className="w-full" size="lg">
                      <Link
                        href={`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`}
                      >
                        Sign in to apply
                      </Link>
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      New here?{' '}
                      <Link
                        href={`/register?next=${encodeURIComponent(`/jobs/${job.id}`)}`}
                        className="font-medium text-primary hover:underline"
                      >
                        Create a candidate account
                      </Link>
                    </p>
                  </div>
                ) : viewer.role === 'CANDIDATE' ? (
                  <div className="space-y-3">
                    {job.status === 'PUBLISHED' ? (
                      <ApplyDialog
                        jobId={job.id}
                        jobTitle={job.title}
                        defaultResumeUrl={viewer.resumeUrl}
                      />
                    ) : (
                      <p className="rounded-lg bg-secondary px-3 py-2 text-center text-xs text-muted-foreground">
                        Applications are only open while a role is published.
                      </p>
                    )}
                    <p className="text-center text-xs text-muted-foreground">
                      Applying uses the profile on your account.
                    </p>
                  </div>
                ) : (
                  <p className="flex items-start gap-2 rounded-lg bg-secondary px-3 py-3 text-xs text-muted-foreground">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    Recruiter and admin accounts cannot apply to job posts. Sign
                    in with a candidate account to apply.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              <ArtworkImage
                src={secondaryCover.src}
                alt={secondaryCover.alt}
                fill
                sizes="(min-width: 1024px) 22rem, 100vw"
                className="object-cover object-center"
              />
            </div>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">About the company</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {representativeImageNote}
              </p>
              <div className="flex items-center gap-3">
                <CompanyMark name={job.company.name} size="md" />
                <div className="min-w-0">
                  <Link
                    href={`/companies/${job.company.id}`}
                    className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                  >
                    {job.company.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {job.company.industry ?? 'Company'}
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                {job.company.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0" />
                    {job.company.location}
                  </p>
                )}
                {job.company.website && (
                  <a
                    href={job.company.website}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-2 truncate hover:text-foreground"
                  >
                    <Globe className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {job.company.website.replace(/^https?:\/\//, '')}
                    </span>
                  </a>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={`/companies/${job.company.id}`}>
                  View company profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

async function getApplicationsForViewer(): Promise<Application[]> {
  const result = await serverFetch<Application[]>('/api/v1/applications/me');
  return result.data ?? [];
}
