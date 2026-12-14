'use client';

import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { JobType, WorkplaceType } from '@/types/api';

export interface JobFilterValues {
  jobType: JobType | 'ALL';
  workplaceType: WorkplaceType | 'ALL';
  location: string;
}

interface FilterPanelProps {
  filters: JobFilterValues;
  locations: string[];
  onChange: (next: JobFilterValues) => void;
  onReset: () => void;
}

export function FilterPanel({
  filters,
  locations,
  onChange,
  onReset,
}: FilterPanelProps) {
  const hasActiveFilters =
    filters.jobType !== 'ALL' ||
    filters.workplaceType !== 'ALL' ||
    filters.location !== 'ALL';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-base">Filter roles</CardTitle>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-8 px-2 text-xs text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="filter-job-type">Employment type</Label>
          <Select
            value={filters.jobType}
            onValueChange={(value) =>
              onChange({ ...filters, jobType: value as JobFilterValues['jobType'] })
            }
          >
            <SelectTrigger id="filter-job-type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              <SelectItem value="FULL_TIME">Full Time</SelectItem>
              <SelectItem value="PART_TIME">Part Time</SelectItem>
              <SelectItem value="CONTRACT">Contract</SelectItem>
              <SelectItem value="INTERNSHIP">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-workplace-type">Workplace mode</Label>
          <Select
            value={filters.workplaceType}
            onValueChange={(value) =>
              onChange({
                ...filters,
                workplaceType: value as JobFilterValues['workplaceType'],
              })
            }
          >
            <SelectTrigger id="filter-workplace-type">
              <SelectValue placeholder="All workplaces" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All workplaces</SelectItem>
              <SelectItem value="REMOTE">Remote</SelectItem>
              <SelectItem value="HYBRID">Hybrid</SelectItem>
              <SelectItem value="ONSITE">Onsite</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-location">Location</Label>
          <Select
            value={filters.location}
            onValueChange={(value) => onChange({ ...filters, location: value })}
          >
            <SelectTrigger id="filter-location">
              <SelectValue placeholder="All locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
