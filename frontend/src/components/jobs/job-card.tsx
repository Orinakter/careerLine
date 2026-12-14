import { ArrowRight, Building2, Clock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { CompanyMark } from '@/components/shared/company-mark';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate, formatEnumLabel, formatSalaryRange } from '@/lib/utils';
import type { Job } from '@/types/api';

export function JobCard({ job }: { job: Job }) {
  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/80 via-primary/30 to-transparent"
      />
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <CompanyMark name={job.company.name} size="md" />
          <div className="min-w-0 space-y-1">
            <Link
              href={`/jobs/${job.id}`}
              className="block truncate text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary"
            >
              {job.title}
            </Link>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <Link
                href={`/companies/${job.company.id}`}
                className="truncate hover:text-foreground hover:underline"
              >
                {job.company.name}
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {job.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="accent">{formatEnumLabel(job.workplaceType)}</Badge>
          <Badge variant="secondary">{formatEnumLabel(job.jobType)}</Badge>
          <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            <MapPin className="h-3 w-3" />
            {job.location}
          </span>
          {job.company.industry && (
            <Badge variant="outline">{job.company.industry}</Badge>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="space-y-0.5">
            <p className="font-mono text-sm font-semibold text-foreground">
              {formatSalaryRange(job.salaryMin, job.salaryMax)}
            </p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Posted {formatDate(job.createdAt)}
            </p>
          </div>

          <Button variant="outline" size="sm" asChild>
            <Link href={`/jobs/${job.id}`}>
              View role
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
