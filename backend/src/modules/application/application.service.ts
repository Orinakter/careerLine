import status from 'http-status';
import type { Prisma } from '../../generated/prisma/client.ts';
import {
  type ApplicationStatus,
  JobStatus,
  Role,
} from '../../generated/prisma/enums.ts';
import { prisma } from '../../lib/prisma.ts';
import { ApiError } from '../../utils/ApiError.ts';
import type { ApplyForJobPayload } from './application.interface.ts';

const jobWithCompanyInclude = {
  select: {
    id: true,
    title: true,
    location: true,
    jobType: true,
    workplaceType: true,
    status: true,
    company: {
      select: {
        id: true,
        name: true,
        location: true,
      },
    },
  },
} satisfies Prisma.JobDefaultArgs;

const applyForJob = async (
  candidateId: string,
  payload: ApplyForJobPayload,
) => {
  const job = await prisma.job.findUnique({
    where: { id: payload.jobId },
    select: {
      id: true,
      status: true,
    },
  });

  if (!job) {
    throw new ApiError(status.NOT_FOUND, 'Job not found');
  }

  if (job.status !== JobStatus.PUBLISHED) {
    throw new ApiError(
      status.BAD_REQUEST,
      'Applications are only accepted for published jobs',
    );
  }

  const existingApplication = await prisma.application.findUnique({
    where: {
      jobId_candidateId: {
        jobId: payload.jobId,
        candidateId,
      },
    },
    select: { id: true },
  });

  if (existingApplication) {
    throw new ApiError(
      status.CONFLICT,
      'You have already applied for this job',
    );
  }

  return prisma.application.create({
    data: {
      jobId: payload.jobId,
      candidateId,
      coverLetter: payload.coverLetter,
      resumeUrl: payload.resumeUrl,
    },
    include: {
      job: jobWithCompanyInclude,
    },
  });
};

const getMyApplications = async (candidateId: string) => {
  return prisma.application.findMany({
    where: { candidateId },
    orderBy: { createdAt: 'desc' },
    include: {
      job: jobWithCompanyInclude,
    },
  });
};

const getRecruiterApplications = async (userId: string, userRole: Role) => {
  return prisma.application.findMany({
    where: userRole === Role.ADMIN ? {} : { job: { recruiterId: userId } },
    orderBy: { createdAt: 'desc' },
    include: {
      job: jobWithCompanyInclude,
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          bio: true,
          resumeUrl: true,
        },
      },
    },
  });
};

const updateApplicationStatus = async (
  applicationId: string,
  userId: string,
  userRole: Role,
  nextStatus: ApplicationStatus,
) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: {
        select: {
          id: true,
          recruiterId: true,
        },
      },
    },
  });

  if (!application) {
    throw new ApiError(status.NOT_FOUND, 'Application not found');
  }

  if (userRole !== Role.ADMIN && application.job.recruiterId !== userId) {
    throw new ApiError(
      status.FORBIDDEN,
      'You do not have permission to update this application',
    );
  }

  return prisma.application.update({
    where: { id: applicationId },
    data: { status: nextStatus },
    include: {
      job: jobWithCompanyInclude,
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const applicationService = {
  applyForJob,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus,
};
