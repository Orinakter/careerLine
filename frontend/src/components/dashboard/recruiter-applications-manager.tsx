'use client';

import * as React from 'react';
import {
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { ApplicationStatusBadge } from '@/components/shared/status-badge';
import { CompanyMark } from '@/components/shared/company-mark';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_PIPELINE_STATUSES,
} from '@/lib/constants';
import { formatDate, formatEnumLabel } from '@/lib/utils';
import { applicationService } from '@/services/application.service';
import type {
  ApplicationStatus,
  RecruiterApplication,
} from '@/types/api';

type StatusFilter = ApplicationStatus | 'ALL';

export function RecruiterApplicationsManager() {
  const { user } = useAuth();
  const { data: applications, error, isLoading, reload } = useAsyncData(() =>
    applicationService.getRecruiterApplications(),
  );
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<RecruiterApplication | null>(
    null,
  );

  const list = React.useMemo(() => applications ?? [], [applications]);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return list.filter((application) => {
      if (
        statusFilter !== 'ALL' &&
        application.status !== statusFilter
      ) {
        return false;
      }
      if (!needle) return true;
      return [
        application.candidate.name,
        application.candidate.email,
        application.job.title,
        application.job.company.name,
      ].some((value) => value.toLowerCase().includes(needle));
    });
  }, [list, query, statusFilter]);

  const counts = React.useMemo(() => {
    const result: Record<string, number> = { ALL: list.length };
    for (const status of APPLICATION_PIPELINE_STATUSES) {
      result[status] = list.filter(
        (application) => application.status === status,
      ).length;
    }
    return result;
  }, [list]);

  const updateStatus = async (
    application: RecruiterApplication,
    status: ApplicationStatus,
  ) => {
    if (status === application.status) return;
    setUpdatingId(application.id);
    try {
      await applicationService.updateApplicationStatus(application.id, status);
      toast.success('Application status updated', {
        description: `${application.candidate.name} is now ${formatEnumLabel(
          status,
        ).toLowerCase()}.`,
      });
      setSelected((current) =>
        current && current.id === application.id
          ? { ...current, status }
          : current,
      );
      reload();
    } catch (cause: unknown) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : 'Could not update the application status.',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications"
        title="Manage applicant pipeline"
        description={
          user?.role === 'ADMIN'
            ? 'All applications across the platform. Move candidates through the pipeline as their status changes.'
            : 'Every application to your job posts, with candidate details and a live status control.'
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Total', value: counts.ALL },
          { label: 'Pending', value: counts.PENDING },
          { label: 'Reviewing', value: counts.REVIEWING },
          { label: 'Shortlisted', value: counts.SHORTLISTED },
          { label: 'Accepted', value: counts.ACCEPTED },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
              {isLoading ? '—' : stat.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="applicant-search" className="sr-only">
            Search applicants
          </label>
          <Input
            id="applicant-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by candidate, email, or role"
            className="h-10 pl-10"
          />
        </div>

        <div className="w-full sm:w-48">
          <label htmlFor="application-status-filter" className="sr-only">
            Filter by application status
          </label>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as StatusFilter)}
          >
            <SelectTrigger id="application-status-filter" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {APPLICATION_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title={
            list.length === 0
              ? 'No applications yet'
              : 'No applications match this view'
          }
          description={
            list.length === 0
              ? 'Publish a role and share it. Applications will appear here with candidate details and cover notes.'
              : 'Try another search term or status filter.'
          }
          action={
            list.length === 0 ? (
              <Button asChild variant="outline">
                <Link href="/dashboard/recruiter/jobs">
                  Review your published roles
                </Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('ALL');
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    {['Candidate', 'Role', 'Applied', 'Resume', 'Status', ''].map(
                      (header, index) => (
                        <th
                          key={`${header}-${index}`}
                          scope="col"
                          className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                        >
                          {header}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visible.map((application) => (
                    <tr key={application.id} className="hover:bg-secondary/20">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-foreground">
                          {application.candidate.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {application.candidate.email}
                        </p>
                      </td>
                      <td className="max-w-[18rem] px-4 py-4">
                        <Link
                          href={`/jobs/${application.jobId}`}
                          target="_blank"
                          className="block truncate text-foreground hover:text-primary"
                        >
                          {application.job.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {application.job.company.name}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                        {formatDate(application.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        {application.resumeUrl ||
                        application.candidate.resumeUrl ? (
                          <a
                            href={
                              application.resumeUrl ??
                              application.candidate.resumeUrl ??
                              '#'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Resume
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            None
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Select
                            value={application.status}
                            disabled={updatingId === application.id}
                            onValueChange={(value) =>
                              updateStatus(
                                application,
                                value as ApplicationStatus,
                              )
                            }
                          >
                            <SelectTrigger
                              className="h-8 w-36 text-xs"
                              aria-label={`Status for ${application.candidate.name}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {APPLICATION_STATUS_OPTIONS.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {updatingId === application.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelected(application)}
                        >
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <ul className="space-y-3 lg:hidden">
            {visible.map((application) => (
              <li key={application.id}>
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <CompanyMark
                      name={application.candidate.name}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {application.candidate.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.candidate.email}
                      </p>
                    </div>
                    <ApplicationStatusBadge status={application.status} />
                  </div>

                  <div className="mt-3 rounded-lg bg-secondary/40 p-3 text-xs">
                    <p className="truncate font-medium text-foreground">
                      {application.job.title}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {application.job.company.name} · Applied{' '}
                      {formatDate(application.createdAt)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1">
                      <Select
                        value={application.status}
                        disabled={updatingId === application.id}
                        onValueChange={(value) =>
                          updateStatus(application, value as ApplicationStatus)
                        }
                      >
                        <SelectTrigger
                          className="h-9 text-xs"
                          aria-label={`Status for ${application.candidate.name}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {APPLICATION_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(application)}
                    >
                      Details
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.candidate.name}</DialogTitle>
                <DialogDescription>
                  Applied for {selected.job.title} ·{' '}
                  {formatDate(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationStatusBadge status={selected.status} />
                  <span className="text-xs text-muted-foreground">
                    {selected.job.company.name} · {selected.job.location}
                  </span>
                </div>

                <div className="grid gap-2 text-sm">
                  <a
                    href={`mailto:${selected.candidate.email}`}
                    className="flex items-center gap-2 text-foreground hover:text-primary"
                  >
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    {selected.candidate.email}
                  </a>
                  {selected.candidate.phone && (
                    <p className="flex items-center gap-2 text-foreground">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {selected.candidate.phone}
                    </p>
                  )}
                </div>

                {selected.candidate.bio && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Candidate bio
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                      {selected.candidate.bio}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Cover note
                  </p>
                  {selected.coverLetter ? (
                    <p className="mt-1.5 whitespace-pre-line rounded-lg bg-secondary/50 p-3 text-sm leading-relaxed text-foreground">
                      {selected.coverLetter}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      No cover note was provided.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  {(selected.resumeUrl ||
                    selected.candidate.resumeUrl) && (
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={
                          selected.resumeUrl ??
                          selected.candidate.resumeUrl ??
                          '#'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open resume
                      </a>
                    </Button>
                  )}
                  <Button asChild size="sm">
                    <a href={`mailto:${selected.candidate.email}`}>
                      <Mail className="h-3.5 w-3.5" />
                      Email candidate
                    </a>
                  </Button>
                </div>

                <div className="space-y-2 rounded-lg border border-border p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Update status
                  </p>
                  <Select
                    value={selected.status}
                    disabled={updatingId === selected.id}
                    onValueChange={(value) =>
                      updateStatus(selected, value as ApplicationStatus)
                    }
                  >
                    <SelectTrigger
                      className="h-9 text-sm"
                      aria-label="Update application status"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {APPLICATION_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
