'use client';

import * as React from 'react';
import {
  BriefcaseBusiness,
  CalendarDays,
  ExternalLink,
  FileText,
  MapPin,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { ApplicationStatusBadge } from '@/components/shared/status-badge';
import { CompanyMark } from '@/components/shared/company-mark';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { cn, formatDate, formatEnumLabel } from '@/lib/utils';
import { applicationService } from '@/services/application.service';
import type { ApplicationStatus } from '@/types/api';

const filters: { value: ApplicationStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWING', label: 'Reviewing' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function CandidateApplications() {
  const { data: applications, error, isLoading, reload } = useAsyncData(() =>
    applicationService.getMyApplications(),
  );
  const [activeFilter, setActiveFilter] = React.useState<
    ApplicationStatus | 'ALL'
  >('ALL');

  const list = applications ?? [];
  const visible =
    activeFilter === 'ALL'
      ? list
      : list.filter((application) => application.status === activeFilter);

  const countFor = (status: ApplicationStatus | 'ALL') =>
    status === 'ALL'
      ? list.length
      : list.filter((application) => application.status === status).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications"
        title="Every application, in one place"
        description="Follow the status of each role you have applied to. Statuses are updated by the hiring team."
        actions={
          <Button asChild variant="outline">
            <Link href="/jobs">
              <Search className="h-4 w-4" />
              Browse jobs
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

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {filters.map((filter) => {
          const count = countFor(filter.value);
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                activeFilter === filter.value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              {filter.label}
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                  activeFilter === filter.value
                    ? 'bg-primary-foreground/15 text-primary-foreground'
                    : 'bg-secondary text-muted-foreground',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={
            list.length === 0
              ? 'You have not applied to any roles yet'
              : 'No applications with this status'
          }
          description={
            list.length === 0
              ? 'When you apply to a role it will appear here, with status updates from the hiring team.'
              : 'Choose a different status filter, or view all applications.'
          }
          action={
            list.length === 0 ? (
              <Button asChild>
                <Link href="/jobs">Browse open roles</Link>
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setActiveFilter('ALL')}>
                View all applications
              </Button>
            )
          }
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((application) => (
            <li key={application.id}>
              <Card className="transition-colors hover:border-primary/30">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <CompanyMark
                        name={application.job.company.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/jobs/${application.jobId}`}
                          className="block truncate text-base font-semibold text-foreground hover:text-primary"
                        >
                          {application.job.title}
                        </Link>
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
                          {application.job.company.name}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {application.job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness className="h-3.5 w-3.5" />
                            {formatEnumLabel(application.job.jobType)}
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Applied {formatDate(application.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      <ApplicationStatusBadge status={application.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatEnumLabel(application.job.workplaceType)}
                      </span>
                    </div>
                  </div>

                  {(application.coverLetter || application.resumeUrl) && (
                    <details className="group mt-4 border-t border-border pt-3">
                      <summary className="cursor-pointer list-none text-xs font-semibold text-primary">
                        <span className="group-open:hidden">
                          View submitted details
                        </span>
                        <span className="hidden group-open:inline">
                          Hide submitted details
                        </span>
                      </summary>
                      <div className="mt-3 space-y-3 rounded-lg bg-secondary/40 p-4 text-sm">
                        {application.coverLetter && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Cover note
                            </p>
                            <p className="mt-1 whitespace-pre-line leading-relaxed text-foreground">
                              {application.coverLetter}
                            </p>
                          </div>
                        )}
                        {application.resumeUrl && (
                          <a
                            href={application.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Resume submitted with this application
                          </a>
                        )}
                      </div>
                    </details>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
