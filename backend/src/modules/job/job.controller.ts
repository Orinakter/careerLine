import type { Request, Response } from 'express';
import status from 'http-status';
import { catchAsync } from '../../utils/catchAsync.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type { CreateJobPayload, UpdateJobPayload } from './job.interface.ts';
import { jobService } from './job.service.ts';

const createJob = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as CreateJobPayload;
    const job = await jobService.createJob(req.user!.id, payload);

    sendResponse(res, {
      statusCode: status.CREATED,
      message: 'Job created successfully',
      data: job,
    });
  },
);

const getAllPublishedJobs = catchAsync(
  async (_req: Request, res: Response): Promise<void> => {
    const jobs = await jobService.getAllPublishedJobs();

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Published jobs retrieved successfully',
      data: jobs,
    });
  },
);

const getMyJobs = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const jobs = await jobService.getMyJobs(req.user!.id);

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Recruiter jobs retrieved successfully',
      data: jobs,
    });
  },
);

const getSingleJob = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const job = await jobService.getSingleJob(String(req.params.id), req.user);

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Job retrieved successfully',
      data: job,
    });
  },
);

const updateJob = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as UpdateJobPayload;
    const updatedJob = await jobService.updateJob(
      String(req.params.id),
      req.user!.id,
      req.user!.role,
      payload,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Job updated successfully',
      data: updatedJob,
    });
  },
);

const deleteJob = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    await jobService.deleteJob(
      String(req.params.id),
      req.user!.id,
      req.user!.role,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Job deleted successfully',
    });
  },
);

export const jobController = {
  createJob,
  getAllPublishedJobs,
  getMyJobs,
  getSingleJob,
  updateJob,
  deleteJob,
};
