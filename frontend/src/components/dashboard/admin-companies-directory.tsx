'use client';

import { Building2 } from 'lucide-react';
import { CompaniesDirectory } from '@/components/companies/companies-directory';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { deriveCompanies } from '@/lib/utils';
import { jobService } from '@/services/job.service';

export function AdminCompaniesDirectory() {
  const { data: jobs, error, isLoading, reload } = useAsyncData(() =>
    jobService.getPublishedJobs(),
  );

  const companies = deriveCompanies(jobs ?? []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform companies"
        title="Companies hiring"
        description="Every company with at least one published role, grouped from the live public job feed."
      />

      <InlineAlert variant="warning" title="Derived from the public job feed">
        <p>
          There is no admin company directory or company management endpoint.
          This view groups published jobs by company using real backend data.
        </p>
        <p className="mt-2 font-mono text-xs">
          Unavailable endpoint: /api/v1/admin/companies
        </p>
      </InlineAlert>

      {error && (
        <InlineAlert
          variant="error"
          title="Companies could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : companies.length > 0 ? (
        <CompaniesDirectory companies={companies} />
      ) : (
        <EmptyState
          icon={<Building2 className="h-5 w-5" />}
          title="No hiring companies yet"
          description="Companies appear once their first role is published."
        />
      )}

      <div className="rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
        <p className="font-semibold text-foreground">Admin capabilities today</p>
        <p className="mt-1">
          An admin can read the public job feed and act on individual jobs by ID
          through the standard job endpoints. Company records themselves have no
          admin listing, create, update, or delete API.
        </p>
      </div>
    </div>
  );
}
