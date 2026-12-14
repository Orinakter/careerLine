'use client';

import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  PlusCircle,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { ArtworkImage } from '@/components/shared/artwork-image';
import { useAuth } from '@/components/providers/auth-provider';
import { CompanyMark } from '@/components/shared/company-mark';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { ApplicationStatusBadge, JobStatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { ApiClientError } from '@/lib/api-client';
import { getCompanyCover } from '@/lib/imagery';
import {
  APPLICATION_PIPELINE_STATUSES,
  APPLICATION_STATUS_OPTIONS,
} from '@/lib/constants';
import { formatDate, formatEnumLabel, formatRelativeDate } from '@/lib/utils';
import { applicationService } from '@/services/application.service';
import { companyService } from '@/services/company.service';
import { jobService } from '@/services/job.service';
import type { Company, Job, RecruiterApplication } from '@/types/api';

interface OverviewData {
  company: Company | null;
  jobs: Job[];
  applications: RecruiterApplication[];
}

export function RecruiterOverview() {
  const { user } = useAuth();

  const { data, error, isLoading, reload } = useAsyncData<OverviewData>(
    async () => {
      const [company, jobs, applications] = await Promise.all([
        companyService.getMyCompany().catch((cause: unknown) => {
          if (cause instanceof ApiClientError && cause.statusCode === 404) {
            return null;
          }
          throw cause;
        }),
        jobService.getMyJobs(),
        applicationService.getRecruiterApplications(),
      ]);
      return { company, jobs, applications };
    },
  );

  const jobs = data?.jobs ?? [];
  const applications = data?.applications ?? [];
  const company = data?.company ?? null;
  const cover = company ? getCompanyCover(company.id) : null;

  const liveRoles = jobs.filter((job) => job.status === 'PUBLISHED').length;
  const drafts = jobs.filter((job) => job.status === 'DRAFT').length;
  const inReview = applications.filter((application) =>
    ['PENDING', 'REVIEWING', 'SHORTLISTED'].includes(application.status),
  ).length;
  const offers = applications.filter(
    (application) => application.status === 'ACCEPTED',
  ).length;

  const maxPipeline = Math.max(
    1,
    ...APPLICATION_PIPELINE_STATUSES.map(
      (status) =>
        applications.filter((application) => application.status === status)
          .length,
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Recruiter dashboard"
        title={user ? `Good to see you, ${user.name.split(' ')[0]}` : 'Hiring workspace'}
        description="Your live roles, applicant pipeline, and company profile at a glance."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/dashboard/recruiter/applications">
                <Users className="h-4 w-4" />
                Applications
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/recruiter/jobs/new">
                <PlusCircle className="h-4 w-4" />
                Create job
              </Link>
            </Button>
          </>
        }
      />

      {error && (
        <InlineAlert
          variant="error"
          title="Workspace data could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[7.5rem] rounded-xl" />
          ))
        ) : (
          <>
            <StatCard
              label="Live roles"
              value={liveRoles}
              description={`${drafts} draft${drafts === 1 ? '' : 's'} waiting`}
              icon={<BriefcaseBusiness className="h-5 w-5" />}
            />
            <StatCard
              label="Applicants"
              value={applications.length}
              description="Across all your job posts"
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="In pipeline"
              value={inReview}
              description="Pending, reviewing, shortlisted"
              icon={<ArrowRight className="h-5 w-5" />}
            />
            <StatCard
              label="Offers accepted"
              value={offers}
              description="Accepted applications"
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
          </>
        )}
      </div>

      {!isLoading && !company && (
        <Card className="border-primary/30 bg-accent/40">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Set up your company profile
                </p>
                <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                  A company is required before you can publish a role. It takes
                  about a minute.
                </p>
              </div>
            </div>
            <Button asChild className="shrink-0">
              <Link href="/dashboard/recruiter/company">
                Create company profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="self-start">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base">Recent applicants</CardTitle>
            <Link
              href="/dashboard/recruiter/applications"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Manage all
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-14 w-full rounded-lg" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No applications yet"
                description="Once candidates apply to your published roles, they will appear here with their details and current status."
                className="border-0 bg-transparent p-4 shadow-none"
                action={
                  <Button asChild variant="outline">
                    <Link href="/dashboard/recruiter/jobs">
                      Review your job posts
                    </Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {applications.slice(0, 5).map((application) => (
                  <li
                    key={application.id}
                    className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {application.candidate.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.job.title} ·{' '}
                        {formatRelativeDate(application.createdAt)}
                      </p>
                    </div>
                    <ApplicationStatusBadge status={application.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Pipeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {APPLICATION_PIPELINE_STATUSES.map((status) => {
                const count = applications.filter(
                  (application) => application.status === status,
                ).length;
                const label =
                  APPLICATION_STATUS_OPTIONS.find(
                    (option) => option.value === status,
                  )?.label ?? status;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-mono font-semibold text-foreground">
                        {count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary/80"
                        style={{ width: `${(count / maxPipeline) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            {company && cover && (
              <div className="relative aspect-[16/7] overflow-hidden bg-muted">
                <ArtworkImage
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  sizes="(min-width: 1024px) 20rem, 100vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
                />
              </div>
            )}
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm">Company</CardTitle>
              <Link
                href="/dashboard/recruiter/company"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Edit
              </Link>
            </CardHeader>
            <CardContent>
              {company ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CompanyMark name={company.name} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {company.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {company.industry ?? 'Industry not set'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {company.location ?? 'Location not set'}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No company profile yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-base">Your recent job posts</CardTitle>
          <Link
            href="/dashboard/recruiter/jobs"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={<BriefcaseBusiness className="h-5 w-5" />}
              title="No job posts yet"
              description="Create a draft, review it, then publish when you are ready to receive applications."
              className="border-0 bg-transparent p-4 shadow-none"
              action={
                <Button asChild>
                  <Link href="/dashboard/recruiter/jobs/new">Create your first job</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {jobs.slice(0, 4).map((job) => (
                <li
                  key={job.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                      className="truncate text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {job.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatEnumLabel(job.workplaceType)} · {job.location} ·
                      Posted {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="outline">
                      {
                        applications.filter(
                          (application) => application.jobId === job.id,
                        ).length
                      }{' '}
                      applicants
                    </Badge>
                    <JobStatusBadge status={job.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
