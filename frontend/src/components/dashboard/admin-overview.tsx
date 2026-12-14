'use client';

import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Info,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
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
import { API_LIMITATIONS } from '@/lib/constants';
import {
  deriveCompanies,
  formatDate,
  formatEnumLabel,
  formatRelativeDate,
} from '@/lib/utils';
import { applicationService } from '@/services/application.service';
import { companyService } from '@/services/company.service';
import { jobService } from '@/services/job.service';
import type {
  Company,
  Job,
  RecruiterApplication,
} from '@/types/api';

interface AdminOverviewData {
  publishedJobs: Job[];
  myJobs: Job[];
  applications: RecruiterApplication[];
  company: Company | null;
}

export function AdminOverview() {
  const { user } = useAuth();

  const { data, error, isLoading, reload } = useAsyncData<AdminOverviewData>(
    async () => {
      const [publishedJobs, myJobs, applications, company] = await Promise.all([
        jobService.getPublishedJobs(),
        jobService.getMyJobs(),
        applicationService.getRecruiterApplications(),
        companyService.getMyCompany().catch((cause: unknown) => {
          if (cause instanceof ApiClientError && cause.statusCode === 404) {
            return null;
          }
          throw cause;
        }),
      ]);
      return { publishedJobs, myJobs, applications, company };
    },
  );

  const publishedJobs = data?.publishedJobs ?? [];
  const applications = data?.applications ?? [];
  const companies = deriveCompanies(publishedJobs);
  const accepted = applications.filter(
    (application) => application.status === 'ACCEPTED',
  ).length;
  const inReview = applications.filter((application) =>
    ['PENDING', 'REVIEWING', 'SHORTLISTED'].includes(application.status),
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title={user ? `Platform overview` : 'Platform overview'}
        description="A platform-wide view of live roles, hiring companies, and the application pipeline."
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/admin/jobs">
              Review platform jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      {error && (
        <InlineAlert
          variant="error"
          title="Platform data could not be loaded"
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
              label="Published roles"
              value={publishedJobs.length}
              description="Live on the public board"
              icon={<BriefcaseBusiness className="h-5 w-5" />}
            />
            <StatCard
              label="Hiring companies"
              value={companies.length}
              description="With at least one live role"
              icon={<Building2 className="h-5 w-5" />}
            />
            <StatCard
              label="Applications"
              value={applications.length}
              description={`${inReview} still in pipeline`}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="Accepted offers"
              value={accepted}
              description="Across all roles"
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base">Recent applications</CardTitle>
            <Link
              href="/dashboard/admin/jobs"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View jobs
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No applications in the system"
                description="Candidate applications across all recruiters will appear here."
                className="border-0 bg-transparent p-4 shadow-none"
              />
            ) : (
              <ul className="divide-y divide-border">
                {applications.slice(0, 6).map((application) => (
                  <li
                    key={application.id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {application.candidate.name}{' '}
                        <span className="font-normal text-muted-foreground">
                          → {application.job.title}
                        </span>
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.job.company.name} · Applied{' '}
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
              <CardTitle className="text-sm">Admin account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {user && (
                <>
                  <p className="font-semibold text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Badge variant="accent">
                      {formatEnumLabel(user.role)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Joined {formatDate(user.createdAt)}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Info className="h-4 w-4 text-primary" />
                Admin API coverage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">
              <p>
                The backend does not expose dedicated admin management
                endpoints. This dashboard uses the available role-permitted
                endpoints:
              </p>
              <ul className="space-y-1.5 font-mono text-[11px] text-foreground">
                <li>GET /api/v1/jobs</li>
                <li>GET /api/v1/jobs/me</li>
                <li>GET /api/v1/applications/recruiter</li>
                <li>GET /api/v1/companies/me</li>
              </ul>
              <div className="border-t border-border pt-3">
                <p className="font-semibold text-foreground">Not available</p>
                <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
                  <li>{API_LIMITATIONS.adminUsers}</li>
                  <li>{API_LIMITATIONS.adminCompanies}</li>
                  <li>{API_LIMITATIONS.adminJobs}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            href: '/dashboard/admin/users',
            icon: Users,
            title: 'Users',
            description: 'Admin user directory is unavailable in the API.',
          },
          {
            href: '/dashboard/admin/companies',
            icon: Building2,
            title: 'Companies',
            description: 'View companies derived from the live job feed.',
          },
          {
            href: '/dashboard/admin/jobs',
            icon: BriefcaseBusiness,
            title: 'Jobs',
            description: 'Review, close, or remove published roles.',
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <item.icon className="h-5 w-5 text-primary" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              {item.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-base">Newest published roles</CardTitle>
          <Link
            href="/jobs"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Public board
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : publishedJobs.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No published roles at the moment.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {publishedJobs.slice(0, 5).map((job) => (
                <li
                  key={job.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/jobs/${job.id}`}
                      className="truncate text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {job.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {job.company.name} · {job.location} ·{' '}
                      {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <JobStatusBadge status={job.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
