'use client';

import { Building2, Lock } from 'lucide-react';
import Link from 'next/link';
import { JobForm } from '@/components/dashboard/job-form';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { ApiClientError } from '@/lib/api-client';
import { companyService } from '@/services/company.service';

export function JobCreateView() {
  const { data: company, error, isLoading, reload } = useAsyncData(() =>
    companyService.getMyCompany().catch((cause: unknown) => {
      if (cause instanceof ApiClientError && cause.statusCode === 404) {
        return null;
      }
      throw cause;
    }),
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-72" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-[36rem] w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Create job" title="Draft a new role" />
        <InlineAlert
          variant="error"
          title="Could not verify your company profile"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Create job"
          title="Draft a new role"
          description="A company profile is required before you can create a job post."
        />
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Set up your company first
            </h2>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every job post is attached to a company. Add your company name,
              industry, and a short description, then return here to publish
              your first role.
            </p>
            <Button asChild className="mt-6">
              <Link href="/dashboard/recruiter/company">
                <Building2 className="h-4 w-4" />
                Create company profile
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <JobForm />;
}
