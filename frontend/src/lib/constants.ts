import type {
  ApplicationStatus,
  JobStatus,
  JobType,
  WorkplaceType,
} from '@/types/api';

export const JOB_TYPE_OPTIONS: { value: JobType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full time' },
  { value: 'PART_TIME', label: 'Part time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

export const WORKPLACE_TYPE_OPTIONS: { value: WorkplaceType; label: string }[] = [
  { value: 'ONSITE', label: 'Onsite' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export const JOB_STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'CLOSED', label: 'Closed' },
];

export const APPLICATION_STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
}[] = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWING', label: 'Reviewing' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'ACCEPTED', label: 'Accepted' },
];

export const APPLICATION_PIPELINE_STATUSES: ApplicationStatus[] = [
  'PENDING',
  'REVIEWING',
  'SHORTLISTED',
  'ACCEPTED',
  'REJECTED',
];

export const API_LIMITATIONS = {
  companiesDirectory: 'GET /api/v1/companies',
  companyDetail: 'GET /api/v1/companies/:id',
  savedJobs: 'GET/POST/DELETE /api/v1/saved-jobs',
  adminUsers: 'GET /api/v1/admin/users',
  adminCompanies: 'GET /api/v1/admin/companies',
  adminJobs: 'GET /api/v1/admin/jobs',
} as const;
