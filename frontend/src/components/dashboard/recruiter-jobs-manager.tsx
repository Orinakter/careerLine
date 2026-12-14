'use client';

import * as React from 'react';
import {
  BriefcaseBusiness,
  ExternalLink,
  Loader2,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ConfirmationDialog } from '@/components/shared/confirmation-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { JobStatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { JOB_STATUS_OPTIONS } from '@/lib/constants';
import {
  formatDate,
  formatEnumLabel,
  formatSalaryRange,
} from '@/lib/utils';
import { jobService } from '@/services/job.service';
import type { Job, JobStatus } from '@/types/api';

type StatusFilter = JobStatus | 'ALL';

export function RecruiterJobsManager() {
  const { data: jobs, error, isLoading, reload } = useAsyncData(() =>
    jobService.getMyJobs(),
  );
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Job | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const list = React.useMemo(() => jobs ?? [], [jobs]);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return list.filter((job) => {
      if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
      if (!needle) return true;
      return [job.title, job.location, job.company.name, job.jobType].some(
        (value) => value.toLowerCase().includes(needle),
      );
    });
  }, [list, query, statusFilter]);

  const counts = {
    ALL: list.length,
    PUBLISHED: list.filter((job) => job.status === 'PUBLISHED').length,
    DRAFT: list.filter((job) => job.status === 'DRAFT').length,
    CLOSED: list.filter((job) => job.status === 'CLOSED').length,
  };

  const changeStatus = async (job: Job, status: JobStatus) => {
    setPendingId(job.id);
    try {
      await jobService.updateJob(job.id, { status });
      toast.success(
        status === 'PUBLISHED'
          ? 'Role published'
          : status === 'CLOSED'
            ? 'Role closed'
            : 'Role moved to drafts',
        {
          description:
            status === 'PUBLISHED'
              ? 'It is now visible on the public job board.'
              : status === 'CLOSED'
                ? 'It is hidden from the public board.'
                : 'Only you can see this role.',
        },
      );
      reload();
    } catch (cause: unknown) {
      toast.error(
        cause instanceof Error ? cause.message : 'Could not update this role.',
      );
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await jobService.deleteJob(deleteTarget.id);
      toast.success('Job post deleted', {
        description: 'The role and its applications were removed.',
      });
      setDeleteTarget(null);
      reload();
    } catch (cause: unknown) {
      toast.error(
        cause instanceof Error ? cause.message : 'Could not delete this role.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Job posts"
        title="My job posts"
        description="Manage drafts, published roles, and closed positions from one place."
        actions={
          <Button asChild>
            <Link href="/dashboard/recruiter/jobs/new">
              <PlusCircle className="h-4 w-4" />
              Create job
            </Link>
          </Button>
        }
      />

      {error && (
        <InlineAlert
          variant="error"
          title="Job posts could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {[
          { label: 'All posts', value: counts.ALL },
          { label: 'Published', value: counts.PUBLISHED },
          { label: 'Drafts', value: counts.DRAFT },
          { label: 'Closed', value: counts.CLOSED },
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
          <label htmlFor="job-post-search" className="sr-only">
            Search your job posts
          </label>
          <Input
            id="job-post-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or location"
            className="h-10 pl-10"
          />
        </div>

        <div className="w-full sm:w-44">
          <label htmlFor="job-status-filter" className="sr-only">
            Filter by status
          </label>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as StatusFilter)}
          >
            <SelectTrigger id="job-status-filter" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {JOB_STATUS_OPTIONS.map((option) => (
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
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<BriefcaseBusiness className="h-5 w-5" />}
          title={list.length === 0 ? 'No job posts yet' : 'No posts match this view'}
          description={
            list.length === 0
              ? 'Create a draft role, give it a clear description, then publish when you are ready to hire.'
              : 'Adjust the search term or status filter to see other posts.'
          }
          action={
            list.length === 0 ? (
              <Button asChild>
                <Link href="/dashboard/recruiter/jobs/new">Create a job post</Link>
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
          {/* Desktop table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    {['Role', 'Status', 'Type', 'Salary', 'Updated', ''].map(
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
                  {visible.map((job) => (
                    <tr key={job.id} className="hover:bg-secondary/20">
                      <td className="max-w-[22rem] px-4 py-4">
                        <Link
                          href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                          className="block truncate font-semibold text-foreground hover:text-primary"
                        >
                          {job.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {job.location}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <JobStatusBadge status={job.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {formatEnumLabel(job.jobType)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-foreground">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                        {formatDate(job.updatedAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {job.status === 'PUBLISHED' && (
                            <Button
                              asChild
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <Link
                                href={`/jobs/${job.id}`}
                                target="_blank"
                                aria-label={`View ${job.title} publicly`}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            </Button>
                          )}
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            aria-label={`Edit ${job.title}`}
                          >
                            <Link
                              href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs"
                            disabled={pendingId === job.id}
                            onClick={() =>
                              changeStatus(
                                job,
                                job.status === 'PUBLISHED'
                                  ? 'CLOSED'
                                  : 'PUBLISHED',
                              )
                            }
                          >
                            {pendingId === job.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : job.status === 'PUBLISHED' ? (
                              'Close'
                            ) : (
                              'Publish'
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            aria-label={`Delete ${job.title}`}
                            onClick={() => setDeleteTarget(job)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {visible.map((job) => (
              <li key={job.id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                        className="block truncate text-sm font-semibold text-foreground"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {job.location}
                      </p>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">
                      {formatEnumLabel(job.jobType)}
                    </Badge>
                    <span className="rounded-md bg-secondary px-2 py-0.5 font-mono">
                      {formatSalaryRange(job.salaryMin, job.salaryMax)}
                    </span>
                    <span className="px-1 py-0.5">
                      Updated {formatDate(job.updatedAt)}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Link href={`/dashboard/recruiter/jobs/${job.id}/edit`}>
                        Edit
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      disabled={pendingId === job.id}
                      onClick={() =>
                        changeStatus(
                          job,
                          job.status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED',
                        )
                      }
                    >
                      {pendingId === job.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : job.status === 'PUBLISHED' ? (
                        'Close'
                      ) : (
                        'Publish'
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 text-destructive"
                      aria-label={`Delete ${job.title}`}
                      onClick={() => setDeleteTarget(job)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
        <p className="font-semibold text-foreground">Visibility rules</p>
        <p className="mt-1">
          Published roles appear on the public job board and accept
          applications. Drafts are private to you, and closed roles stay in your
          workspace but are hidden from candidates.
        </p>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this job post?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and all applications attached to it will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete job post"
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
