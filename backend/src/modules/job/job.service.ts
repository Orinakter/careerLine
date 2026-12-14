import status from 'http-status';
import type { Job, Prisma } from '../../generated/prisma/client.ts';
import { JobStatus, Role } from '../../generated/prisma/enums.ts';
import { prisma } from '../../lib/prisma.ts';
import type { AuthenticatedUser } from '../../types/express.d.ts';
import { ApiError } from '../../utils/ApiError.ts';
import type { CreateJobPayload, UpdateJobPayload } from './job.interface.ts';

const companySummarySelect = {
  id: true,
  name: true,
  location: true,
  industry: true,
  website: true,
} satisfies Prisma.CompanySelect;

const findOwnedJobOrThrow = async (
  jobId: string,
  userId: string,
  userRole: Role,
): Promise<Job> => {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new ApiError(status.NOT_FOUND, 'Job not found');
  }

  if (userRole !== Role.ADMIN && job.recruiterId !== userId) {
    throw new ApiError(
      status.FORBIDDEN,
      'You do not have permission to modify this job',
    );
  }

  return job;
};

const createJob = async (recruiterId: string, payload: CreateJobPayload) => {
  const company = await prisma.company.findUnique({
    where: { ownerId: recruiterId },
    select: { id: true },
  });

  if (!company) {
    throw new ApiError(
      status.BAD_REQUEST,
      'You must create a company before posting a job',
    );
  }

  return prisma.job.create({
    data: {
      ...payload,
      companyId: company.id,
      recruiterId,
    },
    include: {
      company: {
        select: companySummarySelect,
      },
    },
  });
};

const getAllPublishedJobs = async () => {
  return prisma.job.findMany({
    where: { status: JobStatus.PUBLISHED },
    orderBy: { createdAt: 'desc' },
    include: {
      company: {
        select: companySummarySelect,
      },
    },
  });
};

const getMyJobs = async (recruiterId: string) => {
  return prisma.job.findMany({
    where: { recruiterId },
    orderBy: { createdAt: 'desc' },
    include: {
      company: {
        select: companySummarySelect,
      },
    },
  });
};

const getSingleJob = async (jobId: string, requester?: AuthenticatedUser) => {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: {
        select: companySummarySelect,
      },
    },
  });

  if (!job) {
    throw new ApiError(status.NOT_FOUND, 'Job not found');
  }

  const canViewUnpublished =
    requester?.role === Role.ADMIN || requester?.id === job.recruiterId;

  if (job.status !== JobStatus.PUBLISHED && !canViewUnpublished) {
    throw new ApiError(status.NOT_FOUND, 'Job not found');
  }

  return job;
};

const updateJob = async (
  jobId: string,
  userId: string,
  userRole: Role,
  payload: UpdateJobPayload,
) => {
  const existingJob = await findOwnedJobOrThrow(jobId, userId, userRole);

  const effectiveMin =
    payload.salaryMin !== undefined ? payload.salaryMin : existingJob.salaryMin;
  const effectiveMax =
    payload.salaryMax !== undefined ? payload.salaryMax : existingJob.salaryMax;

  if (
    effectiveMin !== null &&
    effectiveMax !== null &&
    effectiveMax < effectiveMin
  ) {
    throw new ApiError(
      status.BAD_REQUEST,
      'salaryMax must be greater than or equal to salaryMin',
    );
  }

  return prisma.job.update({
    where: { id: jobId },
    data: payload,
    include: {
      company: {
        select: companySummarySelect,
      },
    },
  });
};

const deleteJob = async (
  jobId: string,
  userId: string,
  userRole: Role,
): Promise<void> => {
  await findOwnedJobOrThrow(jobId, userId, userRole);

  await prisma.job.delete({
    where: { id: jobId },
  });
};

export const jobService = {
  createJob,
  getAllPublishedJobs,
  getMyJobs,
  getSingleJob,
  updateJob,
  deleteJob,
};
