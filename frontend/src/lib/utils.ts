import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Job } from '@/types/api';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatSalaryRange(
  salaryMin?: number | null,
  salaryMax?: number | null,
): string {
  if (salaryMin == null && salaryMax == null) {
    return 'Compensation not specified';
  }

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

  if (salaryMin != null && salaryMax != null) {
    if (salaryMin === salaryMax) {
      return formatter.format(salaryMin);
    }
    return `${formatter.format(salaryMin)} – ${formatter.format(salaryMax)}`;
  }

  if (salaryMin != null) {
    return `From ${formatter.format(salaryMin)}`;
  }

  return `Up to ${formatter.format(salaryMax as number)}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  const diffMs = date.getTime() - Date.now();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (Math.abs(diffDays) < 7) {
    const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    return formatter.format(diffDays, 'day');
  }

  return formatDate(dateString);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * The public companies directory is derived from the published job feed,
 * because the backend does not expose `GET /companies` or `GET /companies/:id`.
 */
export interface DerivedCompany {
  id: string;
  name: string;
  location: string | null;
  industry: string | null;
  website: string | null;
  openRolesCount: number;
  jobs: Job[];
}

export function deriveCompanies(jobs: Job[]): DerivedCompany[] {
  const map = new Map<string, DerivedCompany>();

  for (const job of jobs) {
    const existing = map.get(job.company.id);
    if (existing) {
      existing.openRolesCount += 1;
      existing.jobs.push(job);
      continue;
    }

    map.set(job.company.id, {
      id: job.company.id,
      name: job.company.name,
      location: job.company.location,
      industry: job.company.industry,
      website: job.company.website,
      openRolesCount: 1,
      jobs: [job],
    });
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.openRolesCount !== a.openRolesCount) {
      return b.openRolesCount - a.openRolesCount;
    }
    return a.name.localeCompare(b.name);
  });
}

export function uniqueSorted(values: (string | null | undefined)[]): string[] {
  return Array.from(
    new Set(values.filter((value): value is string => Boolean(value))),
  ).sort((a, b) => a.localeCompare(b));
}

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}
