'use client';

import { ArrowLeft, SearchX } from 'lucide-react';
import Link from 'next/link';
import { JobForm } from '@/components/dashboard/job-form';
import { InlineAlert } from '@/components/shared/inline-alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsyncData } from '@/hooks/use-async-data';
import { ApiClientError } from '@/lib/api-client';
import { jobService } from '@/services/job.service';

export function JobEditView({ jobId }: { jobId: string }) {
  const { data: job, error, isLoading, reload } = useAsyncData(() =>
    jobService.getSingleJob(jobId).catch((cause: unknown) => {
      if (
        cause instanceof ApiClientError &&
        (cause.statusCode === 404 || cause.statusCode === 403)
      ) {
        return null;
      }
      throw cause;
    }),
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-80" />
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
        <InlineAlert
          variant="error"
          title="This job post could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
        <Button asChild variant="outline">
          <Link href="/dashboard/recruiter/jobs">
            <ArrowLeft className="h-4 w-4" />
            Back to job posts
          </Link>
        </Button>
      </div>
    );
  }

  if (!job) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <SearchX className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Job post not found
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            This role does not exist, or it belongs to another recruiter. You
            can only edit job posts that you created.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard/recruiter/jobs">Back to my job posts</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <JobForm job={job} />;
}
