'use client';

import * as React from 'react';
import { BriefcaseBusiness, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ArtworkImage } from '@/components/shared/artwork-image';
import Link from 'next/link';
import { JobCard } from '@/components/jobs/job-card';
import { FilterPanel, type JobFilterValues } from '@/components/jobs/filter-panel';
import { SearchBar } from '@/components/jobs/search-bar';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { artwork } from '@/lib/imagery';
import { uniqueSorted } from '@/lib/utils';
import type { Job, JobType, WorkplaceType } from '@/types/api';

type SortOption = 'newest' | 'salary' | 'company';

interface JobsBrowserProps {
  jobs: Job[];
  initialQuery?: string;
  initialJobType?: JobType | 'ALL';
  initialWorkplaceType?: WorkplaceType | 'ALL';
}

export function JobsBrowser({
  jobs,
  initialQuery = '',
  initialJobType = 'ALL',
  initialWorkplaceType = 'ALL',
}: JobsBrowserProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [filters, setFilters] = React.useState<JobFilterValues>({
    jobType: initialJobType,
    workplaceType: initialWorkplaceType,
    location: 'ALL',
  });
  const [sort, setSort] = React.useState<SortOption>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const locations = React.useMemo(
    () => uniqueSorted(jobs.map((job) => job.location)),
    [jobs],
  );

  const filteredJobs = React.useMemo(() => {
    const needle = query.trim().toLowerCase();

    const result = jobs.filter((job) => {
      if (filters.jobType !== 'ALL' && job.jobType !== filters.jobType) {
        return false;
      }
      if (
        filters.workplaceType !== 'ALL' &&
        job.workplaceType !== filters.workplaceType
      ) {
        return false;
      }
      if (filters.location !== 'ALL' && job.location !== filters.location) {
        return false;
      }
      if (!needle) return true;

      return [
        job.title,
        job.company.name,
        job.company.location,
        job.company.industry,
        job.location,
        job.description,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle));
    });

    return result.sort((a, b) => {
      if (sort === 'salary') {
        return (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0);
      }
      if (sort === 'company') {
        return a.company.name.localeCompare(b.company.name);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [jobs, query, filters, sort]);

  const activeFilterCount = [
    filters.jobType !== 'ALL',
    filters.workplaceType !== 'ALL',
    filters.location !== 'ALL',
  ].filter(Boolean).length;

  const resetFilters = () => {
    setFilters({ jobType: 'ALL', workplaceType: 'ALL', location: 'ALL' });
    setQuery('');
  };

  const filterPanel = (
    <FilterPanel
      filters={filters}
      locations={locations}
      onChange={setFilters}
      onReset={resetFilters}
    />
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          {filterPanel}

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
              <ArtworkImage
                src={artwork.remoteWork.src}
                alt={artwork.remoteWork.alt}
                fill
                sizes="18rem"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
              />
            </div>
            <div className="p-4">
              <p className="text-xs font-semibold text-foreground">
                Applying for the first time?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Create a candidate profile once, then apply to any role in a few
                clicks.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-3 w-full">
                <Link href="/register">Create an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by title, team, or city"
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="lg:hidden"
              aria-expanded={mobileFiltersOpen}
              aria-controls="mobile-filter-panel"
              onClick={() => setMobileFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <div className="w-full sm:w-40">
              <Label htmlFor="jobs-sort" className="sr-only">
                Sort roles
              </Label>
              <Select
                value={sort}
                onValueChange={(value) => setSort(value as SortOption)}
              >
                <SelectTrigger id="jobs-sort" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="salary">Highest salary</SelectItem>
                  <SelectItem value="company">Company A–Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {mobileFiltersOpen && (
          <div id="mobile-filter-panel" className="mt-4 lg:hidden">
            {filterPanel}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <p className="text-sm text-muted-foreground">
            <span className="font-mono font-semibold text-foreground">
              {filteredJobs.length}
            </span>{' '}
            {filteredJobs.length === 1 ? 'role' : 'roles'} matching your search
            {jobs.length !== filteredJobs.length && (
              <span className="text-muted-foreground"> · {jobs.length} total</span>
            )}
          </p>
          {(activeFilterCount > 0 || query.length > 0) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-8 text-xs text-muted-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear everything
            </Button>
          )}
        </div>

        {filteredJobs.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              icon={<BriefcaseBusiness className="h-5 w-5" />}
              title={jobs.length === 0 ? 'No roles are live yet' : 'No roles match these filters'}
              description={
                jobs.length === 0
                  ? 'The public feed is empty. Once a hiring team publishes a job, it will appear here.'
                  : 'Try a broader search, remove a filter, or clear the search term to see the full board.'
              }
              action={
                jobs.length === 0 ? (
                  <Button asChild variant="outline">
                    <Link href="/register">Create an account</Link>
                  </Button>
                ) : (
                  <Button variant="outline" onClick={resetFilters}>
                    Clear search and filters
                  </Button>
                )
              }
            />
          </div>
        )}

        <Card className="mt-8 bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">A note on search</p>
          <p className="mt-1">
            Search and filters run against the live public job feed in your
            browser. The backend currently returns all published roles in a
            single request — there are no server-side query parameters.
          </p>
        </Card>
      </div>
    </div>
  );
}
