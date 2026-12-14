export type Role = 'ADMIN' | 'RECRUITER' | 'CANDIDATE';

export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';

export type WorkplaceType = 'ONSITE' | 'REMOTE' | 'HYBRID';

export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';

export type ApplicationStatus =
  | 'PENDING'
  | 'REVIEWING'
  | 'SHORTLISTED'
  | 'REJECTED'
  | 'ACCEPTED';

export interface ApiErrorField {
  path: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  errors?: ApiErrorField[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string | null;
  bio: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  user: UserProfile;
  accessToken: string;
}

export interface Company {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  location: string | null;
  industry: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanySummary {
  id: string;
  name: string;
  location: string | null;
  industry: string | null;
  website: string | null;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  workplaceType: WorkplaceType;
  status: JobStatus;
  salaryMin: number | null;
  salaryMax: number | null;
  companyId: string;
  recruiterId: string;
  createdAt: string;
  updatedAt: string;
  company: CompanySummary;
}

export interface JobSummary {
  id: string;
  title: string;
  location: string;
  jobType: JobType;
  workplaceType: WorkplaceType;
  status: JobStatus;
  company: {
    id: string;
    name: string;
    location: string | null;
  };
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  coverLetter: string | null;
  resumeUrl: string | null;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  job: JobSummary;
}

export interface RecruiterApplication extends Application {
  candidate: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    bio: string | null;
    resumeUrl: string | null;
  };
}
