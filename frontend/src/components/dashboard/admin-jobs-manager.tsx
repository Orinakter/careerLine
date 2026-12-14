'use client';

import * as React from 'react';
import {
  BriefcaseBusiness,
  ExternalLink,
  Loader2,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ConfirmationDialog } from '@/components/shared/confirmation-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  deriveCompanies,
  formatDate,
  formatEnumLabel,
  formatSalaryRange,
} from '@/lib/utils';
import { jobService } from '@/services/job.service';
import type { Job } from '@/types/api';

export function AdminJobsManager() {
  const { data: jobs, error, isLoading, reload } = useAsyncData(() =>
    jobService.getPublishedJobs(),
  );
  const [query, setQuery] = React.useState('');
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [closeTarget, setCloseTarget] = React.useState<Job | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Job | null>(null);
  const [isWorking, setIsWorking] = React.useState(false);

  const list = React.useMemo(() => jobs ?? [], [jobs]);
  const companies = deriveCompanies(list);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((job) =>
      [job.title, job.company.name, job.location, job.jobType].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [list, query]);

  const closeJob = async () => {
    if (!closeTarget) return;
    setIsWorking(true);
    setPendingId(closeTarget.id);
    try {
      await jobService.updateJob(closeTarget.id, { status: 'CLOSED' });
      toast.success('Role closed', {
        description: 'It is no longer visible on the public job board.',
      });
      setCloseTarget(null);
      reload();
    } catch (cause: unknown) {
      toast.error(
        cause instanceof Error ? cause.message : 'Could not close this role.',
      );
    } finally {
      setIsWorking(false);
      setPendingId(null);
    }
  };

  const deleteJob = async () => {
    if (!deleteTarget) return;
    setIsWorking(true);
    setPendingId(deleteTarget.id);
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
      setIsWorking(false);
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform jobs"
        title="Published roles"
        description="Review the roles currently visible on the public job board. Admin actions use the standard job endpoints by ID."
      />

      <InlineAlert variant="warning" title="No admin-wide job listing endpoint">
        <p>
          The backend exposes only published roles publicly and your own posts
          through <code className="font-mono text-xs">/jobs/me</code>. Drafts and
          closed roles owned by other recruiters are not available to this view.
        </p>
        <p className="mt-2 font-mono text-xs">
          Unavailable endpoint: /api/v1/admin/jobs
        </p>
      </InlineAlert>

      {error && (
        <InlineAlert
          variant="error"
          title="Jobs could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="admin-job-search" className="sr-only">
            Search published jobs
          </label>
          <Input
            id="admin-job-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by role, company, or location"
            className="h-10 pl-10"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono font-semibold text-foreground">
            {visible.length}
          </span>{' '}
          of {list.length} live roles · {companies.length} companies
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<BriefcaseBusiness className="h-5 w-5" />}
          title={list.length === 0 ? 'No published roles' : 'No roles match that search'}
          description={
            list.length === 0
              ? 'When recruiters publish roles, they will appear here.'
              : 'Try a different role title, company, or location.'
          }
          action={
            list.length > 0 ? (
              <Button variant="outline" onClick={() => setQuery('')}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    {['Role', 'Company', 'Type', 'Salary', 'Published', ''].map(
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
                      <td className="max-w-[20rem] px-4 py-4">
                        <Link
                          href={`/jobs/${job.id}`}
                          className="block truncate font-semibold text-foreground hover:text-primary"
                        >
                          {job.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {job.location}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/companies/${job.company.id}`}
                          className="text-foreground hover:text-primary"
                        >
                          {job.company.name}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {formatEnumLabel(job.jobType)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-foreground">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <Link
                              href={`/jobs/${job.id}`}
                              target="_blank"
                              aria-label={`View ${job.title}`}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs"
                            disabled={pendingId === job.id}
                            onClick={() => setCloseTarget(job)}
                          >
                            {pendingId === job.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              'Close'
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

          <ul className="space-y-3 md:hidden">
            {visible.map((job) => (
              <li key={job.id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="block truncate text-sm font-semibold text-foreground"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {job.company.name} · {job.location}
                      </p>
                    </div>
                    <Badge variant="success">Published</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">
                      {formatEnumLabel(job.jobType)}
                    </Badge>
                    <span className="rounded-md bg-secondary px-2 py-0.5 font-mono">
                      {formatSalaryRange(job.salaryMin, job.salaryMax)}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-border pt-3">
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <Link href={`/jobs/${job.id}`} target="_blank">
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      disabled={pendingId === job.id}
                      onClick={() => setCloseTarget(job)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Close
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

      <ConfirmationDialog
        open={Boolean(closeTarget)}
        onOpenChange={(open) => {
          if (!open) setCloseTarget(null);
        }}
        title="Close this role?"
        description={
          closeTarget
            ? `“${closeTarget.title}” will be removed from the public board and stop accepting applications. The owning recruiter can republish it from their workspace.`
            : ''
        }
        confirmLabel="Close role"
        isLoading={isWorking}
        variant="default"
        onConfirm={closeJob}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this job post?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and every application attached to it will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete role"
        isLoading={isWorking}
        onConfirm={deleteJob}
      />
    </div>
  );
}
