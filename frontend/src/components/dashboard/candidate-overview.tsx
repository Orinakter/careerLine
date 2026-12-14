'use client';

import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Search,
  Sparkles,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { ApplicationStatusBadge } from '@/components/shared/status-badge';
import { CompanyMark } from '@/components/shared/company-mark';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { formatDate, formatRelativeDate, initials } from '@/lib/utils';
import { applicationService } from '@/services/application.service';

export function CandidateOverview() {
  const { user } = useAuth();
  const { data: applications, error, isLoading, reload } = useAsyncData(() =>
    applicationService.getMyApplications(),
  );

  const list = applications ?? [];
  const activeCount = list.filter((application) =>
    ['PENDING', 'REVIEWING', 'SHORTLISTED'].includes(application.status),
  ).length;
  const shortlistedCount = list.filter((application) =>
    ['SHORTLISTED', 'ACCEPTED'].includes(application.status),
  ).length;
  const offerCount = list.filter(
    (application) => application.status === 'ACCEPTED',
  ).length;

  const profileFields = user
    ? [user.name, user.phone, user.bio, user.resumeUrl]
    : [];
  const filledFields = profileFields.filter(Boolean).length;
  const completion = profileFields.length
    ? Math.round((filledFields / profileFields.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Candidate dashboard"
        title={user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Your workspace'}
        description="Track every application, keep your profile current, and find the next role worth your time."
        actions={
          <Button asChild>
            <Link href="/jobs">
              <Search className="h-4 w-4" />
              Browse roles
            </Link>
          </Button>
        }
      />

      {error && (
        <InlineAlert
          variant="error"
          title="Applications could not be loaded"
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
              label="Applications"
              value={list.length}
              description="Total submissions"
              icon={<FileText className="h-5 w-5" />}
            />
            <StatCard
              label="In progress"
              value={activeCount}
              description="Pending, reviewing, or shortlisted"
              icon={<BriefcaseBusiness className="h-5 w-5" />}
            />
            <StatCard
              label="Shortlisted"
              value={shortlistedCount}
              description="Interviews and offers"
              icon={<CalendarCheck className="h-5 w-5" />}
            />
            <StatCard
              label="Offers"
              value={offerCount}
              description="Accepted applications"
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="self-start">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base">Recent applications</CardTitle>
            <Link
              href="/dashboard/candidate/applications"
              className="text-sm font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : list.length === 0 ? (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title="No applications yet"
                description="Browse the job board and apply to a role. Your applications will show up here with their current status."
                className="border-0 bg-transparent p-4 shadow-none"
                action={
                  <Button asChild>
                    <Link href="/jobs">Find your first role</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {list.slice(0, 5).map((application) => (
                  <li key={application.id}>
                    <div className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <CompanyMark
                          name={application.job.company.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/jobs/${application.jobId}`}
                            className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                          >
                            {application.job.title}
                          </Link>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {application.job.company.name} ·{' '}
                            {application.job.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                          {formatRelativeDate(application.createdAt)}
                        </span>
                        <ApplicationStatusBadge status={application.status} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4 text-primary" />
                Profile strength
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {user && (
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg text-primary-foreground">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Complete</span>
                  <span className="font-mono font-semibold text-foreground">
                    {completion}%
                  </span>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-secondary"
                  role="progressbar"
                  aria-valuenow={completion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completeness"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {[
                  { label: 'Full name', done: Boolean(user?.name) },
                  { label: 'Phone number', done: Boolean(user?.phone) },
                  { label: 'Short bio', done: Boolean(user?.bio) },
                  { label: 'Resume link', done: Boolean(user?.resumeUrl) },
                ].map((field) => (
                  <li key={field.label} className="flex items-center gap-2">
                    <CheckCircle2
                      className={
                        field.done
                          ? 'h-3.5 w-3.5 text-primary'
                          : 'h-3.5 w-3.5 text-muted-foreground/50'
                      }
                    />
                    <span className={field.done ? 'text-foreground' : ''}>
                      {field.label}
                    </span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/dashboard/candidate/profile">Edit profile</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-sand text-sand-foreground">
            <CardContent className="space-y-3 p-5">
              <Sparkles className="h-5 w-5 text-primary" />
              <p className="text-sm font-semibold">
                A cover note changes the conversation.
              </p>
              <p className="text-xs leading-relaxed text-sand-foreground/75">
                Recruiters see your note before your resume. Two honest
                paragraphs beat a template every time.
              </p>
              <Button asChild size="sm" variant="outline" className="bg-transparent">
                <Link href="/jobs">
                  Find a role to apply to
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {list.length > 0 && (
            <p className="px-1 text-xs text-muted-foreground">
              Last application {formatDate(list[0].createdAt)}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
