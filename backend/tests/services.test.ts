import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import bcrypt from 'bcrypt';
import {
  ApplicationStatus,
  JobStatus,
  JobType,
  Role,
  WorkplaceType,
} from '../src/generated/prisma/enums.ts';
import { prisma } from '../src/lib/prisma.ts';
import { applicationService } from '../src/modules/application/application.service.ts';
import { authService } from '../src/modules/auth/auth.service.ts';
import { companyService } from '../src/modules/company/company.service.ts';
import { jobService } from '../src/modules/job/job.service.ts';
import { ApiError } from '../src/utils/ApiError.ts';

type PrismaModelKey = 'user' | 'company' | 'job' | 'application';

const restorers: Array<() => void> = [];

const stubPrismaModel = (
  model: PrismaModelKey,
  delegate: Record<string, unknown>,
): void => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(prisma, model);

  Object.defineProperty(prisma, model, {
    value: delegate,
    configurable: true,
    writable: true,
  });

  restorers.push(() => {
    if (originalDescriptor) {
      Object.defineProperty(prisma, model, originalDescriptor);
    } else {
      delete (prisma as unknown as Record<string, unknown>)[model];
    }
  });
};

afterEach(() => {
  while (restorers.length > 0) {
    restorers.pop()?.();
  }
});

describe('Auth Service', () => {
  it('rejects registration when email already exists', async () => {
    stubPrismaModel('user', {
      findUnique: async () => ({ id: 'user-1' }),
    });

    await assert.rejects(
      () =>
        authService.register({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'password123',
          role: Role.CANDIDATE,
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 409,
    );
  });

  it('logs in valid user and omits password', async () => {
    const hashedPassword = await bcrypt.hash('password123', 4);
    stubPrismaModel('user', {
      findUnique: async () => ({
        id: 'user-1',
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: Role.CANDIDATE,
        phone: null,
        bio: null,
        resumeUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        password: hashedPassword,
      }),
    });

    const result = await authService.login({
      email: 'jane@example.com',
      password: 'password123',
    });

    assert.ok(result.accessToken.length > 0);
    assert.equal(result.user.email, 'jane@example.com');
    assert.equal('password' in result.user, false);
  });

  it('rejects login with invalid password', async () => {
    const hashedPassword = await bcrypt.hash('password123', 4);
    stubPrismaModel('user', {
      findUnique: async () => ({
        id: 'user-1',
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: Role.CANDIDATE,
        phone: null,
        bio: null,
        resumeUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        password: hashedPassword,
      }),
    });

    await assert.rejects(
      () =>
        authService.login({
          email: 'jane@example.com',
          password: 'wrong-password',
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 401,
    );
  });
});

describe('Company Service', () => {
  it('prevents creating more than one company per user', async () => {
    stubPrismaModel('company', {
      findUnique: async () => ({ id: 'comp-1' }),
    });

    await assert.rejects(
      () => companyService.createCompany('user-1', { name: 'Acme Corp' }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 409,
    );
  });

  it('throws 404 when company does not exist', async () => {
    stubPrismaModel('company', {
      findUnique: async () => null,
    });

    await assert.rejects(
      () => companyService.getMyCompany('user-1'),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404,
    );
  });
});

describe('Job Service', () => {
  it('requires company before creating a job', async () => {
    stubPrismaModel('company', {
      findUnique: async () => null,
    });

    await assert.rejects(
      () =>
        jobService.createJob('recruiter-1', {
          title: 'Backend Engineer',
          description: 'Build reliable backend APIs',
          location: 'Remote',
          jobType: JobType.FULL_TIME,
          workplaceType: WorkplaceType.REMOTE,
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 400,
    );
  });

  it('hides draft job from non-owner and exposes it to owner', async () => {
    stubPrismaModel('job', {
      findUnique: async () => ({
        id: 'job-1',
        title: 'Draft Role',
        description: 'Draft description',
        location: 'NYC',
        jobType: JobType.FULL_TIME,
        workplaceType: WorkplaceType.HYBRID,
        status: JobStatus.DRAFT,
        salaryMin: null,
        salaryMax: null,
        companyId: 'comp-1',
        recruiterId: 'recruiter-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        company: {
          id: 'comp-1',
          name: 'Acme',
          location: 'NYC',
          industry: 'Tech',
          website: null,
        },
      }),
    });

    await assert.rejects(
      () =>
        jobService.getSingleJob('job-1', {
          id: 'other-user',
          email: 'other@example.com',
          role: Role.CANDIDATE,
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 404,
    );

    const ownerView = await jobService.getSingleJob('job-1', {
      id: 'recruiter-1',
      email: 'recruiter@example.com',
      role: Role.RECRUITER,
    });
    assert.equal(ownerView.id, 'job-1');
  });

  it('returns recruiter own jobs including drafts', async () => {
    stubPrismaModel('job', {
      findMany: async () => [
        { id: 'job-1', status: JobStatus.DRAFT, recruiterId: 'recruiter-1' },
        {
          id: 'job-2',
          status: JobStatus.PUBLISHED,
          recruiterId: 'recruiter-1',
        },
      ],
    });

    const jobs = await jobService.getMyJobs('recruiter-1');
    assert.equal(jobs.length, 2);
  });

  it('rejects job update by non-owner recruiter', async () => {
    stubPrismaModel('job', {
      findUnique: async () => ({
        id: 'job-1',
        recruiterId: 'recruiter-1',
        salaryMin: 50000,
        salaryMax: 80000,
      }),
    });

    await assert.rejects(
      () =>
        jobService.updateJob('job-1', 'recruiter-2', Role.RECRUITER, {
          title: 'Updated Title',
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 403,
    );
  });

  it('rejects job update when combined salaryMax < salaryMin', async () => {
    stubPrismaModel('job', {
      findUnique: async () => ({
        id: 'job-1',
        recruiterId: 'recruiter-1',
        salaryMin: 80000,
        salaryMax: 120000,
      }),
    });

    await assert.rejects(
      () =>
        jobService.updateJob('job-1', 'recruiter-1', Role.RECRUITER, {
          salaryMax: 60000,
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 400,
    );
  });
});

describe('Application Service', () => {
  it('prevents applying to non-published job', async () => {
    stubPrismaModel('job', {
      findUnique: async () => ({
        id: 'job-1',
        status: JobStatus.CLOSED,
      }),
    });

    await assert.rejects(
      () =>
        applicationService.applyForJob('candidate-1', {
          jobId: 'job-1',
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 400,
    );
  });

  it('prevents duplicate job application', async () => {
    stubPrismaModel('job', {
      findUnique: async () => ({
        id: 'job-1',
        status: JobStatus.PUBLISHED,
      }),
    });
    stubPrismaModel('application', {
      findUnique: async () => ({
        id: 'app-1',
      }),
    });

    await assert.rejects(
      () =>
        applicationService.applyForJob('candidate-1', {
          jobId: 'job-1',
        }),
      (err: unknown) => err instanceof ApiError && err.statusCode === 409,
    );
  });

  it('forbids updating application status for unowned job', async () => {
    stubPrismaModel('application', {
      findUnique: async () => ({
        id: 'app-1',
        job: {
          id: 'job-1',
          recruiterId: 'recruiter-1',
        },
      }),
    });

    await assert.rejects(
      () =>
        applicationService.updateApplicationStatus(
          'app-1',
          'recruiter-2',
          Role.RECRUITER,
          ApplicationStatus.SHORTLISTED,
        ),
      (err: unknown) => err instanceof ApiError && err.statusCode === 403,
    );
  });
});
